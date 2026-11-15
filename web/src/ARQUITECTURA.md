# Arquitectura Refactorizada de El Opositor

## 📊 Resumen de la División

El archivo `app.jsx` de **2917 líneas** ha sido refactorizado en:
- **app.jsx**: 276 líneas (componente principal)
- **6 hooks personalizados**: lógica centralizada y reutilizable
- **Utilidades**: helpers, constantes y estilos globales
- **Configuración**: Firebase config separada

### Total: ~1200 líneas de código distribuidas estratégicamente ✅

---

## 📁 Estructura de Carpetas

```
src/
├── app.jsx (276 líneas) — Componente raíz
├── firebase-config.js — Inicialización de Firebase
├── constants-styles.js — Estilos globales y variantes de animación
├── constants.js — Constantes de la aplicación
│
├── hooks/ (Lógica centralizada)
│   ├── useAppState.js — Todos los estados (84 líneas)
│   ├── useModalSystem.js — Sistema de modales (27 líneas)
│   ├── useAuthLogic.js — Autenticación y perfiles (120 líneas)
│   ├── useTestLogic.js — Lógica de tests (170 líneas)
│   ├── useDataLogic.js — Datos, favoritos, fallos (120 líneas)
│   └── useAppEffects.js — Todos los useEffect (180 líneas)
│
├── utils/
│   └── helpers.js — Funciones de utilidad (shuffleArray, shuffleOptions, etc.)
│
├── components/ (Componentes de vista)
│   ├── Home.jsx
│   ├── Paywall.jsx
│   ├── ConvocatoriaSelector.jsx
│   └── ... (otros componentes)
│
└── data/
    ├── preguntas.json
    ├── preguntas_logirail.json
    ├── preguntas_adif.json
    ├── preguntas_adif_mando.json
    └── psicotecnicos.json
```

---

## 🔍 Qué Hay en Cada Hook

### **useAppState.js**
- Inicialización de TODOS los estados
- Devuelve un objeto con setters y getters
- Computed properties: `isAdifPuesto`, `availableBlocks`

### **useModalSystem.js**
- Sistema de modales (alert, confirm)
- Gestión de promesas para sincronización

### **useAuthLogic.js**
- `handleAuth()` — Login y registro
- `handleForgotPassword()` — Recuperación de contraseña
- `handleLogout()` — Cierre de sesión
- `handleUpdatePassword()` — Cambio de contraseña
- `deleteAccount()` — Eliminación de cuenta

### **useTestLogic.js**
- Todos los tipos de tests: oficial, aleatorio, falladas, favoritas, dudosas, flashcard, psicotécnicos
- `handleOptionClick()`, `handleNext()`, `finishTestAndSave()`
- Prepara y mezcla preguntas

### **useDataLogic.js**
- `toggleFavorite()`, `toggleDoubt()` — Marcar preguntas
- `forceSync()` — Sincronización manual
- `resetStatistics()` — Borrar historial
- `shareResult()` — Compartir resultados
- `calculateBlockStats()` — Estadísticas por bloque
- `handlePaymentSuccess()` — Activar premium

### **useAppEffects.js**
- Listeners de autenticación
- Listeners de Firestore (historial, fallos, favoritas)
- Timer del test
- Botón atrás (Android)
- Inicialización de AdMob
- Gestión de banners

---

## 🔄 Flujo de Datos

```
App.jsx (componente raíz)
    ↓
useAppState (todos los estados)
    ↓
useModalSystem (modales)
    ↓
useAuthLogic (auth)
useTestLogic (tests)
useDataLogic (datos)
    ↓
useAppEffects (efectos: listeners, timers, etc.)
```

---

## 💡 Beneficios de Esta Arquitectura

✅ **Separación de responsabilidades**: Cada hook tiene un propósito claro  
✅ **Reutilizable**: Los hooks pueden importarse en otros componentes  
✅ **Testeable**: Lógica separada del componente raíz  
✅ **Mantenible**: Código organizado y fácil de navegar  
✅ **Performance**: State management optimizado  
✅ **Escalable**: Fácil agregar nuevas features

---

## 🚀 Próximos Pasos

1. **Extraer vistas**: Separar el JSX del `app.jsx` en componentes específicos
   - LoginView.jsx
   - TestView.jsx
   - ResultsView.jsx
   - MenuView.jsx
   - etc.

2. **Componentes reutilizables**: Crear componentes para elementos comunes
   - Button.jsx
   - Modal.jsx
   - Card.jsx
   - etc.

3. **Contexto global**: Considerar usar Context API o Zustand si crece más

---

## 📝 Notas Importantes

- Todos los imports de Firebase se hacen dinámicamente para evitar circular dependencies
- Los estilos globales están en `constants-styles.js`
- Las constantes se importan de `constants.js`
- Los datos de preguntas se cargan como JSON dinámicamente según la convocatoria

