# Arquitectura de El Opositor v2.0

## 📊 Estado Actual

**app.jsx**: 2,916 líneas  
**Estado**: ✅ FUNCIONAL Y COMPLETO

---

## 📁 Estructura de Archivos

```
src/
├── app.jsx (2,916 líneas) ← COMPONENTE PRINCIPAL MONOLÍTICO
│   └── Contiene TODAS las vistas + lógica
│
├── firebase-config.js (18 líneas)
│   └── Inicialización de Firebase
│
├── constants-styles.js (180 líneas)
│   ├── Estilos globales (CSS)
│   ├── Variantes de animación
│   └── Constantes visuales
│
├── constants.js (valores compartidos)
│
├── hooks/ (refactorizados pero no usados actualmente)
│   ├── useAppState.js
│   ├── useAuthLogic.js
│   ├── useTestLogic.js
│   ├── useDataLogic.js
│   ├── useAppEffects.js
│   └── useModalSystem.js
│
├── views/ (parcialmente extractadas)
│   └── TestView.jsx (en progreso)
│
├── components/ (existentes)
│   ├── Paywall.jsx
│   ├── ConvocatoriaSelector.jsx
│   ├── Home.jsx
│   ├── AdifSelector.jsx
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

## 🎯 Por Qué Es Así

El archivo app.jsx es grande porque:

1. **Múltiples vistas integradas**: Home, Login, Selector, Menu, Test, Results, Profile, History, etc.
2. **Estado centralizado**: Todos los estados en un único componente
3. **Lógica compleja**: Timer, animaciones, manejo de tests, estadísticas, etc.

### Ventajas del Estado Actual:
✅ Todo funciona perfectamente  
✅ Fácil de debugguear (todo en un lugar)  
✅ Sin fragmentación de lógica  
✅ Sin problemas de props drilling  

### Desventajas:
❌ Difícil de mantener (muy largo)  
❌ Difícil de entender de un vistazo  
❌ No reutilizable  

---

## 🛠️ Plan de Refactorización (3 Opciones)

### OPCIÓN A: Componentes por Vista (RECOMENDADO)
Extraer cada vista principal a su propio componente:

```
views/
├── TestView.jsx (750 líneas) — Test completo con opciones
├── MenuView.jsx (500 líneas) — Dashboard principal
├── ResultsView.jsx (300 líneas) — Pantalla de resultados
├── ProfileView.jsx (400 líneas) — Perfil usuario
├── LoginView.jsx (350 líneas) — Auth (login/registro)
├── HistoryView.jsx (250 líneas) — Historial tests
├── ResourcesView.jsx (200 líneas) — Recursos
└── HomeView.jsx (150 líneas) — Home page
```

**Resultado**: app.jsx quedaría ~400 líneas (solo routing y orquestación)

**Tiempo**: 2-3 horas  
**Complejidad**: Media (requiere pasar props correctamente)

---

### OPCIÓN B: Context API para Estado Global
Mover estado a Context:

```
context/
├── AppContext.js (estado)
├── AuthContext.js (autenticación)
├── TestContext.js (lógica de tests)
└── DataContext.js (datos Firestore)
```

**Resultado**: app.jsx ~600 líneas, componentes <300 líneas c/u

**Tiempo**: 3-4 horas  
**Complejidad**: Media-Alta

---

### OPCIÓN C: Mantener Actual + Comentarios
Sin extraer vistas, simplemente:
- Agregar comentarios organizadores
- Separar lógica en secciones
- Crear índice de líneas

**Resultado**: Código más legible pero sigue siendo largo

**Tiempo**: 30 minutos  
**Complejidad**: Baja

---

## 💡 Mi Recomendación

**OPCIÓN A** (Componentes por Vista):
- Es el approach más común
- Facilita testing y reutilización futura
- Mantiene app.jsx limpio
- Ya empezamos con TestView.jsx

---

## 📝 Próximos Pasos

Si quieres continuar con la división:

1. **Terminar TestView.jsx** (arreglar errores actuales)
2. **Crear MenuView.jsx** (500 líneas del menú principal)
3. **Crear ResultsView.jsx** (pantalla de resultados)
4. **Crear AuthView.jsx** (login + registro)
5. **Actualizar app.jsx** para usar los componentes

Cada paso ~30 minutos.

---

## 🔗 Referencias

- `app.jsx` - Componente monolítico actual
- `ARQUITECTURA.md` - Primera versión de documentación
- `views/TestView.jsx` - Primer componente extractado
- `firebase-config.js` - Config separada
- `constants-styles.js` - Estilos globales

---

## ✅ Checklist de Funcionalidad

- ✅ Tests completos (aleatorio, oficial, favoritas, falladas, dudosas, psicotécnico)
- ✅ Timer y penalización
- ✅ Guardado en Firestore
- ✅ Autenticación (login, registro, logout)
- ✅ Premium/Paywall
- ✅ Perfil de usuario
- ✅ Historial de tests
- ✅ Estadísticas
- ✅ Búsqueda
- ✅ Racha de estudio
- ✅ Favoritas/Dudosas
- ✅ Múltiples convocatorias
- ✅ Dark mode
- ✅ AdMob banners

