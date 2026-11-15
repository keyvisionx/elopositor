import React, { useState, useEffect } from 'react';
import { Check, ShieldCheck, Loader2, X, Smartphone, Star } from 'lucide-react';
import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';

const isNative = window?.Capacitor?.isNativePlatform?.() ?? false;

// ─────────────────────────────────────────────────
// PANTALLA WEB: descarga la app
// ─────────────────────────────────────────────────
function WebDownloadScreen({ onClose }) {
  const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.leo.elopositor&pli=1';
  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; background: #0f1429; }
    * { box-sizing: border-box; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
    .wd-fadein { animation: fadeUp 0.45s ease forwards; }
    .wd-pulse { animation: pulse 2.5s ease-in-out infinite; }
    .wd-store-btn { display: flex; align-items: center; gap: 0.75rem; background: #FFB300; color: #1a1200; border: none; border-radius: 14px; padding: 1rem 1.5rem; width: 100%; font-family: 'Sora', system-ui; font-weight: 800; font-size: 1rem; cursor: pointer; transition: all 0.2s ease; text-decoration: none; justify-content: center; }
    .wd-store-btn:hover { background: #ffc929; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(255,179,0,0.3); }
    .wd-feature { display: flex; align-items: center; gap: 0.6rem; }
  `;
  const features = ['Más de 440 preguntas oficiales por bloques', 'Simulacro con cronómetro y penalización real', 'Repaso inteligente de tus fallos', 'Estadísticas avanzadas para mejorar', 'Actualizaciones gratuitas hasta el examen'];

  return (
    <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '2rem 1.5rem 3rem', fontFamily: "'Nunito', sans-serif" }}>
      <style>{STYLES}</style>
      <div className="wd-fadein" style={{ background: '#18182a', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '24px', overflow: 'hidden', width: '100%', maxWidth: '480px', position: 'relative' }}>
        {onClose && (
          <button onClick={onClose} style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={16} color="rgba(255,255,255,0.5)" />
          </button>
        )}
        <div style={{ background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', padding: '2.5rem 2rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.12) 0%, transparent 60%)' }} />
          <div className="wd-pulse" style={{ display: 'inline-block', position: 'relative', zIndex: 1, marginBottom: '1rem' }}>
            <svg viewBox="0 0 96 96" width="80" height="80" style={{ display: 'block' }} xmlns="http://www.w3.org/2000/svg">
              <path d="M48 8 L80 8 Q90 8 90 18 L90 58 Q90 80 48 92 Q6 80 6 58 L6 18 Q6 8 16 8 Z" fill="rgba(255,255,255,0.1)"/>
              <path d="M16 8 L80 8 L80 24 L48 36 L16 24 Z" fill="#FFB300"/>
              <text x="48" y="70" textAnchor="middle" fill="#FFB300" fontSize="24" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
            </svg>
          </div>
          <h1 style={{ fontFamily: "'Sora', system-ui", fontSize: '1.55rem', fontWeight: 800, color: 'white', margin: '0 0 0.5rem', position: 'relative', zIndex: 1 }}>Disponible en Android</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', margin: 0, position: 'relative', zIndex: 1, lineHeight: 1.5 }}>El Opositor es una app nativa.<br/>Descárgala gratis en Google Play.</p>
        </div>
        <div style={{ padding: '1.75rem 2rem 2rem' }}>
          <div style={{ marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {features.map((f, i) => (
              <div key={i} className="wd-feature">
                <Check size={14} color="#4ade80" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{f}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', marginBottom: '1.5rem' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#FFB300" color="#FFB300" />)}
            <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', marginLeft: '0.25rem' }}>Preparación oficial para la OPE Renfe 2026</span>
          </div>
          <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="wd-store-btn">Descargar en Google Play</a>
          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem', marginTop: '1rem', marginBottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}><ShieldCheck size={12} /> Descarga gratuita · Suscripción gestionada por Google Play</p>
          {onClose && (
            <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem', textDecoration: 'underline', padding: '0.5rem', fontFamily: "'Nunito', sans-serif" }}>Continuar con la versión web gratuita</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────
// PANTALLA NATIVA: Pago con RevenueCat
// ─────────────────────────────────────────────────
function NativePaywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual' }) {
  const [step, setStep] = useState('cta');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [packages, setPackages] = useState(null);

  useEffect(() => {
    if (!isNative) return;

    const initRevenueCat = async () => {
      // La clave pública de RevenueCat va en .env (VITE_REVENUECAT_ANDROID_KEY), de TU cuenta.
      const rcKey = import.meta.env.VITE_REVENUECAT_ANDROID_KEY;
      if (!rcKey) {
        setErrorMsg('Los pagos aún no están configurados.');
        return;
      }
      try {
        console.log('🔄 Inicializando RevenueCat...');
        await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });

        // 1. Conectamos con tu cuenta usando tu API Key
        await Purchases.configure({ apiKey: rcKey });
        console.log('✅ RevenueCat API configurada');

        // 2. Le decimos a RevenueCat quién es el usuario (su UID de Firebase)
        if (user?.uid) {
          await Purchases.logIn({ appUserID: user.uid });
          console.log('🔗 Usuario identificado en RevenueCat:', user.uid);
        }

        // 3. Descargamos el "Escaparate" (Offerings) que creaste en el panel
        const offerings = await Purchases.getOfferings();
        console.log('💰 Offerings obtenidos:', offerings);

        if (offerings.current && offerings.current.availablePackages.length > 0) {
          setPackages(offerings.current.availablePackages);
          console.log('✅ Planes disponibles:', offerings.current.availablePackages.length);
        } else {
          setErrorMsg('No se encontraron precios. Revisa el Dashboard de RevenueCat.');
          console.error('❌ No hay planes disponibles');
        }
      } catch (error) {
        setErrorMsg('RC Error: ' + (error.message || JSON.stringify(error)));
        console.error("❌ RevenueCat Error:", error);
      }
    };

    initRevenueCat();
  }, [user]);

  const handlePurchase = async () => {
    if (!packages) {
      setErrorMsg('Cargando precios, espera un momento...');
      return;
    }

    setErrorMsg('');
    setStep('processing');
    console.log('🛒 Iniciando compra de plan:', selectedPlan);

    try {
      // Buscamos el paquete exacto (RevenueCat los llama $rc_annual y $rc_monthly por defecto)
      const packageToBuy = packages.find(p =>
        selectedPlan === 'anual' ? p.identifier === '$rc_annual' : p.identifier === '$rc_monthly'
      );

      if (!packageToBuy) {
        setErrorMsg('Plan no disponible temporalmente.');
        setStep('error');
        console.error('❌ Paquete no encontrado:', selectedPlan);
        return;
      }

      console.log('📦 Paquete a comprar:', packageToBuy.identifier);

      // 4. Se abre la ventana blanca de Google Play (¡La que llevamos buscando días!)
      console.log('🎯 Abriendo Google Play Store...');
      const { customerInfo } = await Purchases.purchasePackage({ aPackage: packageToBuy });

      console.log('💳 Compra procesada. Customer info:', customerInfo);

      // 5. Verificamos si Google confirmó que el Entitlement "premium" está activo
      if (typeof customerInfo.entitlements.active['premium'] !== "undefined") {
        console.log('🎉 Acceso premium confirmado en RevenueCat');
        onPaymentSuccess();
      } else {
        setErrorMsg('Pago realizado, pero no se validó el acceso premium.');
        setStep('error');
        console.error('❌ Premium entitlement no activo');
      }

    } catch (error) {
      // Si el usuario simplemente canceló la compra cerrando la pestaña
      if (error.userCancelled) {
        console.log('⚠️ Usuario canceló la compra');
        setStep('cta');
      } else {
        setErrorMsg(error.message || 'Error al procesar el pago.');
        setStep('error');
        console.error('❌ Error en compra:', error);
      }
    }
  };

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; background: #0f1429; }
    * { box-sizing: border-box; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
    .pw-spin { animation: spin 1s linear infinite; }
    .pw-fadein { animation: fadeUp 0.4s ease forwards; }
    .plan-card { flex: 1; border-radius: 16px; padding: 1.25rem 1rem; cursor: pointer; text-align: center; transition: all 0.2s ease; position: relative; }
    .plan-card.active { background: rgba(255,179,0,0.1); border: 2px solid #FFB300; }
    .plan-card.inactive { background: rgba(255,255,255,0.03); border: 1.5px solid rgba(255,255,255,0.1); }
  `;

  if (step === 'processing') {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <style>{STYLES}</style>
        <div style={{ background: '#18182a', borderRadius: '24px', padding: '3rem 2rem', textAlign: 'center' }}>
          <Loader2 size={48} color="#FFB300" className="pw-spin" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ color: 'white', fontFamily: "'Sora', sans-serif" }}>Procesando de forma segura...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '1rem 0.75rem 3rem', fontFamily: "'Nunito', sans-serif" }}>
      <style>{STYLES}</style>
      <div style={{ background: '#18182a', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '24px', overflow: 'hidden', width: '100%', maxWidth: '440px', position: 'relative' }} className="pw-fadein">
        {onClose && <button onClick={onClose} style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color="rgba(255,255,255,0.5)" /></button>}

        <div style={{ background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', padding: '2.5rem 2rem', textAlign: 'center' }}>
          <h1 style={{ fontFamily: "'Sora', system-ui", fontSize: '1.6rem', fontWeight: 800, color: 'white', margin: '1rem 0 0.4rem' }}>Desbloquea tu Plaza</h1>
        </div>

        <div style={{ padding: '1.75rem 2rem 2rem' }}>
          {errorMsg && (
            <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: '12px', padding: '1rem', color: '#f87171', fontSize: '0.85rem', marginBottom: '1.5rem', textAlign: 'center' }}>
              <strong>Mensaje del sistema</strong><br/>{errorMsg}
              <button onClick={() => { setStep('cta'); setErrorMsg(''); }} style={{ background: 'none', border: '1px solid #f87171', color: '#f87171', padding: '0.4rem', borderRadius: '8px', cursor: 'pointer', marginTop: '0.5rem' }}>Volver a intentar</button>
            </div>
          )}

          {step !== 'error' && (
            <>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem' }}>
                <div className={`plan-card ${selectedPlan === 'mensual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('mensual')}>
                  <div style={{ color: selectedPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem' }}>Mensual</div>
                  <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
                </div>
                <div className={`plan-card ${selectedPlan === 'anual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('anual')}>
                  <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>
                  <div style={{ color: selectedPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem' }}>Anual</div>
                  <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {['Más de 440 preguntas oficiales', 'Simulacro con cronómetro', 'Estadísticas avanzadas', 'Actualizaciones gratis'].map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                    <Check size={14} color="#4ade80" style={{ marginTop: '3px' }} />
                    <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{f}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handlePurchase}
                style={{ width: '100%', background: packages ? '#FFB300' : 'rgba(255,179,0,0.4)', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1.1rem', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', cursor: packages ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}
              >
                {packages ? <><Smartphone size={18} /> Suscribirme vía Google Play</> : <><Loader2 className="pw-spin" size={18} /> Conectando con la tienda...</>}
              </button>

              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', marginTop: '1rem', marginBottom: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                <ShieldCheck size={12} /> Pago seguro gestionado por Google
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Paywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual' }) {
  if (!isNative) return <WebDownloadScreen onClose={onClose} />;
  return <NativePaywall user={user} onPaymentSuccess={onPaymentSuccess} onClose={onClose} initialPlan={initialPlan} />;
}
