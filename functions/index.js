"use strict";

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { setGlobalOptions } = require("firebase-functions");
const admin = require("firebase-admin");
const https = require("https");

admin.initializeApp();
const db = admin.firestore();

// TODO: poner aquí el dominio propio cuando lo tengas (CORS y redirecciones de pago).
const APP_URL = "https://TU-DOMINIO";

setGlobalOptions({ maxInstances: 10, region: "europe-west1" });

const REVOLUT_API_KEY = defineSecret("REVOLUT_API_KEY");
const REVOLUT_WEBHOOK_SECRET = defineSecret("REVOLUT_WEBHOOK_SECRET");

// ─── Helper: llamada a la API de Revolut ─────────────────────────────────────
function revolutRequest(method, path, body, apiKey) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: "merchant.revolut.com",
      port: 443,
      path: "/api/1.0" + path,
      method: method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey,
        ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
      },
    };
    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// ─── FUNCIÓN 1: createRevolutOrder ───────────────────────────────────────────
exports.createRevolutOrder = onRequest(
  { secrets: [REVOLUT_API_KEY], cors: [APP_URL] },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { uid, email } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ error: "uid y email son obligatorios" });
    }

    try {
      await admin.auth().getUser(uid);
    } catch (e) {
      return res.status(401).json({ error: "Usuario no válido" });
    }

    const userDoc = await db.collection("users").doc(uid).get();
    if (userDoc.exists && userDoc.data() && userDoc.data().isPremium === true) {
      return res.status(400).json({ error: "El usuario ya tiene acceso premium" });
    }

    const apiKey = REVOLUT_API_KEY.value();

    const orderBody = {
      amount: 10,
      currency: "EUR",
      description: "Acceso completo El Opositor - OPE Renfe",
      metadata: { firebase_uid: uid, email: email },
   redirect_url: APP_URL + "?payment=success",
cancel_redirect_url: APP_URL + "?payment=cancelled",
    };

    const response = await revolutRequest("POST", "/orders", orderBody, apiKey);

    if (response.status !== 201 && response.status !== 200) {
      return res.status(502).json({ error: "Error al crear la orden de pago", details: response.body });
    }

    const order = response.body;

    await db.collection("pendingOrders").doc(order.id).set({
      uid: uid,
      email: email,
      orderId: order.id,
      amount: 10,
      status: "pending",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.status(200).json({
      orderId: order.id,
      checkoutUrl: order.checkout_url,
    });
  }
);

// ─── FUNCIÓN 2: revolutWebhook ────────────────────────────────────────────────
exports.revolutWebhook = onRequest(
  { secrets: [REVOLUT_WEBHOOK_SECRET] },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).send("Method not allowed");
    }

    const signature = req.headers["revolut-signature"];
    const webhookSecret = REVOLUT_WEBHOOK_SECRET.value();

    if (webhookSecret && signature) {
      const crypto = require("crypto");
      const rawBody = JSON.stringify(req.body);
      const expectedSig = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");
      if (signature !== "v1=" + expectedSig) {
        return res.status(401).send("Invalid signature");
      }
    }

    const event = req.body;

    if (event.type !== "ORDER_COMPLETED") {
      return res.status(200).send("Event ignored");
    }

    const orderId = event.order_id;
    const orderRef = db.collection("pendingOrders").doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return res.status(200).send("Order not found, ignoring");
    }

    const orderData = orderDoc.data();
    const uid = orderData.uid;
    const email = orderData.email;
    const status = orderData.status;

    if (status === "completed") {
      return res.status(200).send("Already processed");
    }

    await db.collection("users").doc(uid).set(
      {
        isPremium: true,
        premiumActivatedAt: admin.firestore.FieldValue.serverTimestamp(),
        revolutOrderId: orderId,
      },
      { merge: true }
    );

    await orderRef.update({
      status: "completed",
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.status(200).send("OK");
  }
);

// ─── FUNCIÓN 3: verifyPayment ─────────────────────────────────────────────────
exports.verifyPayment = onRequest(
 { secrets: [REVOLUT_API_KEY], cors: [APP_URL] },
  async (req, res) => {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const orderId = req.query.orderId;
    const uid = req.query.uid;

    if (!orderId || !uid) {
      return res.status(400).json({ error: "orderId y uid son obligatorios" });
    }

    const apiKey = REVOLUT_API_KEY.value();
    const response = await revolutRequest("GET", "/orders/" + orderId, null, apiKey);

    if (response.status !== 200) {
      return res.status(502).json({ error: "Error al consultar la orden" });
    }

    const order = response.body;
    const isPaid = order.state === "COMPLETED";

    if (isPaid) {
      const userRef = db.collection("users").doc(uid);
      const userDoc = await userRef.get();
      if (!userDoc.data() || !userDoc.data().isPremium) {
        await userRef.set(
          {
            isPremium: true,
            premiumActivatedAt: admin.firestore.FieldValue.serverTimestamp(),
            revolutOrderId: orderId,
          },
          { merge: true }
        );
        await db.collection("pendingOrders").doc(orderId).update({
          status: "completed",
          completedAt: admin.firestore.FieldValue.serverTimestamp(),
          source: "verifyPayment_fallback",
        });
      }
    }

    return res.status(200).json({ state: order.state, isPaid: isPaid });
  }
);