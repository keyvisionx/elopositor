# 📦 Estructura Compartida - App & Web

## Objetivo
Mantener sincronizadas las mejoras entre app y web. **70% del código es compartido**, solo difieren en:
- **App**: Sistema de pagos con RevenueCat + Google Play
- **Web**: Acceso gratuito con redirección a Google Play

---

## 📁 Estructura

```
elopositor/
├── shared/                    ← COMPONENTES Y LÓGICA COMÚN (70%)
│   ├── components/
│   │   ├── BottomNav.jsx
│   │   ├── OpoModal.jsx
│   │   ├── OnboardingModal.jsx
│   │   └── GuidedTour.jsx
│   ├── views/
│   │   ├── LoginView.jsx
│   │   ├── MenuView.jsx
│   │   ├── TestView.jsx
│   │   ├── ResultsView.jsx
│   │   ├── HistoryView.jsx
│   │   ├── FlashcardView.jsx
│   │   ├── ReviewView.jsx
│   │   ├── ProgressionView.jsx
│   │   ├── LevelView.jsx
│   │   └── LevelSelector.jsx
│   ├── utils/
│   │   ├── testHelpers.js
│   │   └── ...
│   ├── AvisoLegal.jsx
│   ├── Privacidad.jsx
│   ├── Terminos.jsx
│   ├── Soporte.jsx
│   ├── LegalPage.jsx
│   ├── Home.jsx
│   ├── ConvocatoriaSelector.jsx
│   ├── AdifSelector.jsx
│   ├── firebase.js
│   ├── constants-gamification.js
│   ├── constants-styles.js
│   ├── constants.js
│   └── globalStyles.js
│
├── src/                       ← SOLO DIFERENCIAS DE APP (30%)
│   ├── App.jsx               (Paywall + RevenueCat)
│   ├── Paywall.jsx           (Específico: integración Google Play)
│   ├── views/ProfileView.jsx (Específico: con gestión de suscripción)
│   ├── preguntas*.json
│   ├── psicotecnicos.json
│   └── [otros archivos locales]
│
└── web/src/                   ← SOLO DIFERENCIAS DE WEB (30%)
    ├── App.jsx                (PremiumModal + redirección a Google Play)
    ├── PremiumModal.jsx       (Específico: modal de premium)
    ├── views/ProfileView.jsx  (Específico: mostrar opción de descargar app)
    ├── preguntas*.json
    ├── psicotecnicos.json
    └── [otros archivos locales]
```

---

## 🔄 Cómo Sincronizar

### **Cambios Comunes (UI, Lógica, Vistas)**
1. Edita en `/shared`
2. Ambos (app y web) se actualizan automáticamente

### **Cambios Específicos de App**
- `src/App.jsx` - Lógica con Paywall
- `src/Paywall.jsx` - UI de compra
- `src/views/ProfileView.jsx` - Gestión de suscripción
- App solo verifica `isPremium` y usa RevenueCat

### **Cambios Específicos de Web**
- `web/src/App.jsx` - Lógica con PremiumModal
- `web/src/PremiumModal.jsx` - UI de upgrade
- `web/src/views/ProfileView.jsx` - Botón descargar app
- Web redirecciona siempre a Google Play

---

## ✅ Flujo de Trabajo Recomendado

### Para Mejoras en Componentes/Vistas
```bash
# 1. Edita en shared (mejor experiencia del usuario)
nano shared/components/BottomNav.jsx
# ó
nano shared/views/MenuView.jsx

# 2. Compila web
cd web && npm run build

# 3. Compila app (si aplica)
cd .. && npm run build:app
```

### Para Cambios de Pago
```bash
# App: Edita src/Paywall.jsx o src/views/ProfileView.jsx
nano src/Paywall.jsx

# Web: Edita web/src/PremiumModal.jsx o web/src/views/ProfileView.jsx
nano web/src/PremiumModal.jsx
```

---

## 🚀 Imports Automáticos

### En `web/src/App.jsx`:
```jsx
// Desde shared
import MenuView from '../../shared/views/MenuView';
import { BottomNav } from '../../shared/components/BottomNav';

// Local (específico de web)
import PremiumModal from './PremiumModal';
```

### En `src/App.jsx`:
```jsx
// Desde shared
import MenuView from '../shared/views/MenuView';
import { BottomNav } from '../shared/components/BottomNav';

// Local (específico de app)
import Paywall from './Paywall';
```

---

## 💡 Reglas de Sincronización

| Cambio | Dónde editar | Resultado |
|--------|-------------|----------|
| Nueva feature en Menu | `shared/views/MenuView.jsx` | ✅ App + Web |
| Bug en Test | `shared/views/TestView.jsx` | ✅ App + Web |
| Mejora en Bottom Nav | `shared/components/BottomNav.jsx` | ✅ App + Web |
| Cambiar precios | `src/Paywall.jsx` | ⚠️ Solo App |
| Agregar btn Google Play | `web/src/PremiumModal.jsx` | ⚠️ Solo Web |
| Validaciones de login | `shared/views/LoginView.jsx` | ✅ App + Web |

---

## 📝 Checklist Antes de Deploy

- [ ] Editar en `/shared` si es cambio común
- [ ] Compilar web: `cd web && npm run build`
- [ ] Verificar que no hay errores de import
- [ ] Si es cambio de app, compilar también app
- [ ] Test en web: `firebase serve`
- [ ] Push a Git
- [ ] Deploy: `firebase deploy`

---

**Ventajas:**
- ✅ Una única fuente de verdad
- ✅ Cambios sincronizados automáticamente
- ✅ Menos duplicación de código
- ✅ Más fácil de mantener
