# 📋 Guía: Cómo rellenar Google Play Data Safety

**Ubicación:** Google Play Console → Tu app "El Opositor" → Seguridad de datos → Cuestionario de seguridad de datos

---

## ❓ PREGUNTA 1: ¿Recoges datos de usuarios?

**RESPUESTA:** ✅ SÍ

---

## ❓ PREGUNTA 2: ¿Cuáles son los datos que recoges?

Marca TODAS las que aplican (en tu caso):

### Datos de identidad
- ☑️ **Dirección de correo electrónico** — Para autenticación y comunicación

### Datos financieros
- ☑️ **Información de compra** — Registro de suscripciones/pagos (vía Revolut y Google Play)

### Datos de ubicación
- ☐ **Ubicación precisa** (NO aplica)
- ☐ **Ubicación aproximada** (NO aplica)

### Datos de salud y bienestar
- ☐ (NO aplica)

### Datos personales
- ☑️ **Otros datos personales** → Especifica: "Datos académicos y de progreso educativo: respuestas a tests, puntuaciones, tiempo de estudio, bloques temáticos practicados, historial de preguntas respondidas"

### Datos de uso de la app
- ☑️ **Datos sobre interacción con app** — Vía Firebase Analytics:
  - Qué secciones de la app usas
  - Cuánto tiempo pasas en cada sección
  - Qué tests realizas
  - Tu progreso general

---

## ❓ PREGUNTA 3: ¿Para qué propósitos usas estos datos?

Marca TODAS que aplican:

- ☑️ **Gestión de cuentas** — Login, autenticación, recuperación de contraseña
- ☑️ **Comunicaciones** — Notificaciones, soporte, cambios de políticas
- ☑️ **Análisis y análisis de uso** — Entender cómo se usa la app, mejorar features
- ☑️ **Funcionalidad de la app** — Guardar progreso, sincronizar datos
- ☑️ **Cumplimiento legal** — Impuestos, regulaciones, términos de servicio
- ☑️ **Seguridad y protección contra fraude** — Detectar abuso, proteger cuenta

**NO marques:**
- ☐ Publicidad personalizada (NO haces esto, los anuncios de AdMob son genéricos en versión free)
- ☐ Venta de datos a terceros (NO lo haces)

---

## ❓ PREGUNTA 4: ¿Compartes estos datos con terceros?

**RESPUESTA:** ☑️ SÍ

**¿Con quiénes? (Marca aplicable y sé específico):**

| Tercero | Tipos de datos compartidos | Motivo |
|---------|---------------------------|--------|
| **Google Firebase** | Email, contraseña cifrada, datos académicos, datos de uso | Almacenamiento y autenticación |
| **Google Analytics (vía Firebase)** | Datos de uso anónimos | Análisis de la app |
| **Google AdMob** | Identificador de publicidad del dispositivo (GAID/IDFA) | Mostrar anuncios en versión free |
| **Revolut** | Email, monto de suscripción, ID de usuario | Procesamiento de pagos |
| **Google Play Store** | Información de suscripción | Billing y verificación de suscripción |

---

## ❓ PREGUNTA 5: ¿Son estos terceros de confianza (certified partners)?

**RESPUESTA:** ✅ SÍ

- Google (Firebase, Analytics, AdMob, Play Store) → ✅ Certified
- Revolut → ✅ Proveedor de pago regulado (FinTech europeo)

---

## ❓ PREGUNTA 6: ¿Cifras datos sensibles?

**RESPUESTA:** ✅ SÍ

- ✅ Contraseña: Cifrada por Firebase Authentication (algoritmo bcrypt)
- ✅ Datos en tránsito: HTTPS/SSL entre app y servidores
- ✅ Datos en reposo: Firebase almacena cifrados
- ⚠️ Pagos: Revolut cifra con estándares PCI-DSS

---

## ❓ PREGUNTA 7: ¿Permites a usuarios eliminar datos?

**RESPUESTA:** ✅ SÍ

- Los usuarios pueden eliminar su cuenta desde Ajustes → Perfil → Eliminar cuenta
- Se eliminan todos los datos en un plazo de 30 días

---

## ❓ PREGUNTA 8: ¿Tienes una Política de Privacidad clara y accesible?

**RESPUESTA:** ✅ SÍ

- Disponible dentro de la app (menú)
- Disponible en web: [TU DOMINIO]/privacidad
- URL a proporcionar: `https://elopositor-leo.web.app/privacidad` (o donde alojes)

---

## ❓ PREGUNTA 9: ¿Cumples COPPA (Children's Online Privacy Protection)?

**RESPUESTA:** ✅ NO aplica (No recogemos datos de menores)

- Tu app está dirigida a mayores de 18 años
- Tu política explícitamente dice que eliminas cuentas de menores detectadas

---

## ✅ RESUMEN PARA GOOGLE PLAY

**Copia-pega en el formulario:**

```
"El Opositor recopila:
- Email (autenticación)
- Datos académicos y de progreso (historial de tests, respuestas, puntuaciones)
- Datos de uso anónimos (via Firebase Analytics)
- Información de suscripción (via Revolut y Google Play Store)

Los datos se comparten con:
- Google Firebase (almacenamiento)
- Google Analytics (análisis)
- Google AdMob (publicidad, versión free solo)
- Revolut (procesamiento de pagos)

Todos los datos están cifrados. Los usuarios pueden eliminar su cuenta en cualquier momento desde Ajustes. Política de Privacidad completa disponible en la app y en elopositor-leo.web.app/privacidad"
```

---

## 🔐 CHECKLIST ANTES DE ENVIAR

- [ ] Leíste la Política de Privacidad completa
- [ ] Confirmaste que todas las afirmaciones en Data Safety son ciertas
- [ ] Incluiste TODOS los terceros (Firebase, AdMob, Revolut, Google Play)
- [ ] Mencionaste que es solo para mayores de 18 años
- [ ] Incluiste un link a tu Política de Privacidad
- [ ] Especificaste que los datos están cifrados
- [ ] Confirmaste que los usuarios pueden eliminar datos

**⚠️ IMPORTANTE:** Google audita estas respuestas. Si mientes y lo detectan, te banan la app y la cuenta de desarrollador.

