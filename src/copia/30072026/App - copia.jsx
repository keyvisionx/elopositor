import React, { useState, useEffect } from 'react';
import { 
  Check, CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Award, 
  History, Home as HomeIcon, BarChart3, Cloud, Loader2, UserCircle, LogOut, Lock, Mail, Train, Target, Clock, Filter, ClipboardList, KeyRound, ExternalLink, FileText, Globe, BookMarked, Star, Trash2, RefreshCw, Smartphone, CreditCard
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { App as CapacitorApp } from '@capacitor/app';
//  import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
// import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';

// ============================================================================
// CONFIGURACIÓN REAL DE FIREBASE (PRODUCCIÓN)
// ============================================================================
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updatePassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  deleteUser
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, onSnapshot, 
  doc, setDoc, arrayUnion, arrayRemove, getDocs, deleteDoc, getDoc
} from 'firebase/firestore';

// IMPORTACIONES LOCALES
import Paywall from './Paywall';
import AvisoLegal from './AvisoLegal';
import Privacidad from './Privacidad';
import Terminos from './Terminos';
import Soporte from './Soporte';
import HomePage from './Home';  // fichero renombrado: home.jsx → Home.jsx
import allQuestionsData from './preguntas.json';
import preguntasLogirail from './preguntas_logirail.json';
import preguntasPsicotecnicos from './psicotecnicos.json';
import ConvocatoriaSelector from './ConvocatoriaSelector';

// Firebase config — cargada desde .env (nunca escribas las claves aquí)
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const pageVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2 } }
};

// ============================================================================
// CONFIGURACIÓN DEL TEST
// ============================================================================
const TEST_LENGTH = 30; 
const TEST_DURATION_SECONDS = 45 * 60; 
// Fecha aproximada del examen OPE Renfe 2026 (actualizar cuando se publique)
const RENFE_EXAM_DATE = new Date('2026-11-15');

function shuffleArray(array) {
  let shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const formatTime = (totalSeconds) => {
  if (totalSeconds === undefined || isNaN(totalSeconds)) return "00:00";
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function App() {
  // ==================== ESTADOS DE APLICACIÓN ====================
  const [currentView, setCurrentView] = useState('home');
  
  // Estados de Autenticación y Premium
  const [user, setUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [convocatoria, setConvocatoria] = useState(null); 
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoginView, setIsLoginView] = useState(true); 
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState({ type: '', text: '' });
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registerStep, setRegisterStep] = useState(1);
  const [registerProfile, setRegisterProfile] = useState({ nombre: '', oposiciones: [], tiempoExamen: '', horasEstudio: '' });
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [paywallDefaultPlan, setPaywallDefaultPlan] = useState('anual'); 
  const [adMobReady, setAdMobReady] = useState(false);

  // Estados de Base de Datos Firebase
  const [testHistory, setTestHistory] = useState([]);
  const [failedQuestions, setFailedQuestions] = useState([]);
  const [favoriteQuestions, setFavoriteQuestions] = useState([]); 
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false); 

  // ESTADO DEL BANCO DE PREGUNTAS
  const allQuestions = convocatoria === 'logirail' ? preguntasLogirail : (allQuestionsData || []);
  const [selectedBlock, setSelectedBlock] = useState('Todos');

  // Estados del Test
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isOfficialMode, setIsOfficialMode] = useState(false); 
  const [testTypeInfo, setTestTypeInfo] = useState(''); 
  const [userAnswers, setUserAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION_SECONDS);
  
  const [testResult, setTestResult] = useState({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });

  // Estados para el Perfil
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [userProfileData, setUserProfileData] = useState(null);

  // Racha de estudio
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('opo_streak') || '0'));

  // Onboarding
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);

  // Búsqueda
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Preguntas dudosas
  const [doubtQuestions, setDoubtQuestions] = useState([]);

  // Modo Flashcard
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [flashcardScore, setFlashcardScore] = useState({ knew: 0, didntKnow: 0 });

  // PWA install prompt
  const [pwaInstallEvent, setPwaInstallEvent] = useState(null);

  // Toast de racha
  const [streakToast, setStreakToast] = useState(null); // { days: N }
  const [actionToast, setActionToast] = useState(null); // { text, icon, color }

  // Notificaciones de estudio
  const [notifPermission, setNotifPermission] = useState(() => {
    try { return Notification.permission; } catch(e) { return 'default'; }
  });

  const availableBlocks = React.useMemo(() => ['Todos', ...new Set(allQuestions.map(q => q.bloque))].filter(Boolean).sort(), [allQuestions]);

  // ==================== SISTEMA DE MODALES ====================
  const [modal, setModal] = React.useState(null);
  const modalRef = React.useRef(null);
  useEffect(() => { modalRef.current = modal; }, [modal]);

  const showAlert = (title, message, icon = 'info') =>
    new Promise(resolve => setModal({ type:'alert', title, message, icon,
      onConfirm: () => { setModal(null); resolve(); } }));

  const showConfirm = (title, message, icon = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar') =>
    new Promise(resolve => setModal({ type:'confirm', title, message, icon, confirmText, cancelText,
      onConfirm: () => { setModal(null); resolve(true); },
      onCancel:  () => { setModal(null); resolve(false); } }));

  // ==================== EFECTOS ====================
      // ==========================================
  // INICIALIZACIÓN DE ADMOB (Motor)
  // ==========================================


  // PUBLICIDAD.
 // = useEffect(() => {
 // = const initAdMob = async () => {
   // = try {
     // = await AdMob.initialize({
      // =  requestTrackingAuthorization: true,
     // =   initializeForTesting: true 
     // = });
     // = setAdMobReady(true);
    // =  console.log('AdMob inicializado correctamente');


  // =  } catch (error) {
 // =    console.error('Error al inicializar AdMob:', error);
  // =  }
// =  };
 // = initAdMob();
// = }, []);

  useEffect(() => {
    const initAdMob = async () => {
      try {
        await AdMob.initialize({
          requestTrackingAuthorization: true,
          initializeForTesting: true 
        });
        setAdMobReady(true); // <-- EL SEGURO: Avisamos de que el motor está listo
        console.log('AdMob inicializado correctamente');
      } catch (error) {
        console.error('Error al inicializar AdMob:', error);
      }
    };
    initAdMob();
  }, []);


 // ==========================================
  // GESTOR DE BANNER ADMOB (SIMPLE Y DIRECTO)
  // ==========================================
  // useEffect(() => {
  //  if (!adMobReady) return;

   // const manageBanner = async () => {
    //  const viewsWithMenu = ['selector', 'menu', 'history', 'profile', 'resources', 'results', 'review'];
     // const hasAdSpace = viewsWithMenu.includes(currentView) && !isPremium && !showSearch;

   //   if (!hasAdSpace) {
      //  try { await AdMob.removeBanner(); } catch (e) {}
     //   return;
    //  }

    //  try {
     //   await AdMob.showBanner({
 // adId: 'ca-app-pub-3940256099942544/6300978111',
 // adSize: BannerAdSize.ADAPTIVE_BANNER,
 // position: BannerAdPosition.BOTTOM_CENTER,  // 👈 cambia TOP_CENTER por BOTTOM_CENTER
//  margin: 0,
 // isTesting: true
// });
   //   } catch (error) { console.log(error); }
   // };

  //  manageBanner();
  // }, [currentView, isPremium, adMobReady, showSearch]);

  useEffect(() => {
    if (!adMobReady) return;

    const manageBanner = async () => {
      const viewsWithMenu = ['selector', 'menu', 'history', 'profile', 'resources', 'results', 'review'];
      const hasAdSpace = viewsWithMenu.includes(currentView) && !isPremium && !showSearch;

      if (!hasAdSpace) {
        try { await AdMob.removeBanner(); } catch (e) {}
        return;
      }

      try {
        await AdMob.showBanner({
          adId: 'ca-app-pub-3940256099942544/6300978111',
          adSize: BannerAdSize.ADAPTIVE_BANNER, 
          position: BannerAdPosition.TOP_CENTER,
          margin: 0, 
          isTesting: true
        });
      } catch (error) { console.log(error); }
    };

    manageBanner();
  }, [currentView, isPremium, adMobReady, showSearch]);

  // Lógica del Temporizador
  useEffect(() => {
    let interval = null;
    if (currentView === 'test' && !showExplanation && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (currentView === 'test' && timeLeft === 0 && !showExplanation) {
      setCurrentView('saving'); // evita doble disparo del efecto
      showAlert('¡Tiempo agotado!', 'El test se enviará automáticamente.', 'time').then(() => finishTestAndSave());
    }
    return () => clearInterval(interval);
  }, [currentView, showExplanation, timeLeft]);

  // Auth & Premium Status Check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Comprobar verificación de email
        if (!currentUser.emailVerified) {
          setIsPremium(false);
          setPendingVerification(true);
          setCurrentView('login');
          setIsLoginView(true);
          setAuthLoading(false);
          return;
        }
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserProfileData(data);
          // Restaurar racha desde Firestore si es mayor que la local
          if (data.streak) {
            const localStreak = parseInt(localStorage.getItem('opo_streak') || '0');
            if (data.streak > localStreak) {
              setStreak(data.streak);
              localStorage.setItem('opo_streak', String(data.streak));
            }
            if (data.lastStudyDate) localStorage.setItem('opo_last_study', data.lastStudyDate);
          }
          if (data.isPremium === true) {
            setIsPremium(true);
            setCurrentView('selector');
          } else {
            setIsPremium(false);
            setCurrentView('paywall');
          }
        } else {
          setIsPremium(false);
          setCurrentView('paywall');
        }
      } else {
        setIsPremium(false);
        // Solo redirigir a login si el usuario estaba en una vista que requiere auth
        // Si está en 'home', dejarlo en home
        setCurrentView(prev => 
          prev === 'home' ? 'home' : 'login'
        );
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firebase Firestore Data (Historial, Falladas, Favoritas)
  useEffect(() => {
    if (!user) {
      setTestHistory([]);
      setFailedQuestions([]);
      setFavoriteQuestions([]);
      return;
    }

    const historyRef = collection(db, 'users', user.uid, 'history');
    const unsubscribeHistory = onSnapshot(historyRef, (snapshot) => {
      const historyData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      historyData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTestHistory(historyData);
    });

    const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
    const unsubscribeProgress = onSnapshot(progressRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.failedIds) setFailedQuestions(data.failedIds);
        else setFailedQuestions([]);
        
        if (data.favoriteIds) setFavoriteQuestions(data.favoriteIds);
        else setFavoriteQuestions([]);
        if (data.doubtIds) setDoubtQuestions(data.doubtIds);
        else setDoubtQuestions([]);
        if (data.doubtIds) setDoubtQuestions(data.doubtIds);
        else setDoubtQuestions([]);
        if (data.doubtIds) setDoubtQuestions(data.doubtIds);
        else setDoubtQuestions([]);
      } else {
        setFailedQuestions([]);
        setFavoriteQuestions([]);
      }
    });

    return () => {
      unsubscribeHistory();
      unsubscribeProgress();
    };
  }, [user, isPremium]);


  // ── Gestión del botón ATRÁS (Android y Web) ──────────────────────────────
  // ── Gestión del botón ATRÁS NATIVO (Android) ──────────────────────────────
  const currentViewRef = React.useRef(currentView);
  useEffect(() => { currentViewRef.current = currentView; }, [currentView]);

  useEffect(() => {
    // Escuchamos el botón físico de Android
    const handleBackButton = () => {
      const view = currentViewRef.current;
      
      // 1. Si hay una ventana emergente abierta, no hacemos nada para evitar fallos
      if (modalRef.current) return;

      // 2. Si estamos en las pantallas base, cerramos la app como es lógico
      if (view === 'home' || view === 'login' || view === 'selector') {
        CapacitorApp.exitApp();
        return;
      }

      // 3. Si estamos haciendo un test, preguntamos antes de salir
      if (view === 'test') {
        showConfirm('¿Salir del test?', 'Se perderá el progreso de este test.', 'exit', 'Sí, salir', 'Seguir estudiando')
          .then(ok => { if (ok) setCurrentView('menu'); });
        return;
      }

      // 4. Si estamos en el panel de control, retrocedemos a la selección de Oposición
      if (view === 'menu') { 
        setCurrentView('selector'); 
        return; 
      }
      
      // 5. Desde cualquier otra pantalla (Perfil, Recursos, Stats), volvemos al menú principal
      setCurrentView('menu');
    };

    CapacitorApp.addListener('backButton', handleBackButton);

    return () => {
      CapacitorApp.removeAllListeners();
    };
  }, []);

  // ==================== FUNCIONES DE AUTENTICACIÓN ====================
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    // ── Login ──────────────────────────────────────────────────────────────
    if (isLoginView) {
      setIsAuthenticating(true);
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // FORZAR RECARGA DE ESTADO DESDE EL SERVIDOR DE FIREBASE
        await userCredential.user.reload();
        
        // Comprobar si realmente está verificado tras recargar
        if (!userCredential.user.emailVerified) {
          setAuthError('Por favor, verifica tu correo antes de entrar.');
          await signOut(auth); // Desloguearlo para que no se quede a medias
          setIsAuthenticating(false);
          return;
        }

        // --- LA SOLUCIÓN: FORZAR LA ENTRADA DIRECTA ---
        // Apagamos la pantalla de espera por si el listener secundario la encendió
        setPendingVerification(false);
        
        // Comprobamos en la base de datos si es Premium y lo mandamos a la pantalla correcta
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists() && userDoc.data().isPremium === true) {
          setIsPremium(true);
          setCurrentView('selector');
        } else {
          setIsPremium(false);
          setCurrentView('paywall');
        }
        // ----------------------------------------------

      } catch (error) {
        if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') setAuthError('Contraseña o correo incorrectos.');
        else if (error.code === 'auth/user-not-found') setAuthError('No existe una cuenta con este correo.');
        else setAuthError('Error de conexión. Inténtalo de nuevo.');
      } finally {
        setIsAuthenticating(false);
      }
      return;
    }

    // ── Registro paso 2: crear cuenta con perfil ───────────────────────────
    setIsAuthenticating(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        isPremium: false,
        createdAt: new Date().toISOString(),
        nombre: registerProfile.nombre || '',
        oposiciones: registerProfile.oposiciones || [],
        tiempoExamen: registerProfile.tiempoExamen || '',
        horasEstudio: registerProfile.horasEstudio || '',
      });
      await sendEmailVerification(userCredential.user);
      setPendingVerification(true);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') setAuthError('Ya existe una cuenta con este correo.');
      else if (error.code === 'auth/weak-password') setAuthError('La contraseña debe tener al menos 6 caracteres.');
      else setAuthError('Error de conexión. Inténtalo de nuevo.');
      setRegisterStep(1);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotMessage({ type: 'error', text: 'Introduce tu correo electrónico.' });
      return;
    }
    setIsSendingReset(true);
    setForgotMessage({ type: '', text: '' });
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotMessage({ type: 'success', text: '¡Correo enviado! Revisa tu bandeja de entrada y la carpeta de spam.' });
      setForgotEmail('');
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        setForgotMessage({ type: 'error', text: 'No existe ninguna cuenta con este correo.' });
      } else {
        setForgotMessage({ type: 'error', text: 'Error al enviar el correo. Inténtalo de nuevo.' });
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    setIsUpdatingPassword(true);
    setPasswordMessage({ type: '', text: '' });
    try {
      await updatePassword(user, newPassword);
      setPasswordMessage({ type: 'success', text: '¡Contraseña actualizada correctamente!' });
      setNewPassword('');
    } catch (error) {
      if (error.code === 'auth/requires-recent-login') setPasswordMessage({ type: 'error', text: 'Por seguridad, cierra sesión y vuelve a entrar para cambiar tu contraseña.' });
      else setPasswordMessage({ type: 'error', text: 'Error al actualizar la contraseña.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // ==================== LÓGICA DE PAGOS ====================
  const handlePaymentSuccess = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { isPremium: true }, { merge: true });
      setIsPremium(true);
      setCurrentView('selector');
      showAlert('¡Bienvenido a Premium!', 'Pago activado correctamente. ¡A por tu plaza!', 'success');
    } catch (error) {
    }
  };

  // ==================== HERRAMIENTAS RÁPIDAS ====================
  const forceSync = async () => {
    if (!user) return;
    const btn = document.getElementById('sync-btn');
    if (btn) btn.classList.add('animate-spin');
    try {
      const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
      const snap = await getDoc(progressRef);
      if (snap.exists()) {
        const data = snap.data();
        setFailedQuestions(data.failedIds || []);
        setFavoriteQuestions(data.favoriteIds || []);
      }
    } finally {
      if (btn) setTimeout(() => btn.classList.remove('animate-spin'), 700);
    }
  };

  const resetStatistics = async () => {
    if(!user) return;
    const confirm1 = await showConfirm('¿Borrar todo el historial?', 'Estás a punto de eliminar TODO tu historial y estadísticas. Esta acción no se puede deshacer.', 'delete', 'Sí, borrar todo', 'Cancelar');
    if (!confirm1) return;
    const confirm2 = await showConfirm('Última confirmación', '¿Seguro? Se borrarán todos tus tests, fallos y favoritas permanentemente.', 'warning', 'Borrar definitivamente', 'No, cancelar');
    if (!confirm2) return;

    setIsResetting(true);
    try {
      const historyRef = collection(db, 'users', user.uid, 'history');
      const snapshot = await getDocs(historyRef);
      const deletePromises = snapshot.docs.map(docSnap => deleteDoc(doc(db, 'users', user.uid, 'history', docSnap.id)));
      await Promise.all(deletePromises);
      const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
      await setDoc(progressRef, { failedIds: [], favoriteIds: [], doubtIds: [] });
      setDoubtQuestions([]);
      localStorage.removeItem('opo_streak');
      localStorage.removeItem('opo_last_study');
      setStreak(0);
      showAlert('¡Listo!', 'Estadísticas e historial borrados correctamente. ¡A por todas!', 'success');
    } catch (error) {
      showAlert('Error', 'Hubo un problema al intentar borrar los datos. Inténtalo de nuevo.', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const deleteAccount = async () => {
  if (!user) return;
  const confirm1 = await showConfirm('¿Eliminar tu cuenta?', 'Se borrarán todos tus datos, historial y acceso de forma permanente. Esta acción es irreversible.', 'delete', 'Sí, eliminar mi cuenta', 'Cancelar');
  if (!confirm1) return;
  const confirm2 = await showConfirm('Última confirmación', 'Perderás todo: historial, estadísticas y acceso premium. ¿Seguro que quieres continuar?', 'warning', 'Eliminar definitivamente', 'No, conservar cuenta');
  if (!confirm2) return;
  try {
    const uid = user.uid;
    // 1. Borrar subcolecciones de Firestore
    const historyRef = collection(db, 'users', uid, 'history');
    const histSnap = await getDocs(historyRef);
    await Promise.all(histSnap.docs.map(d => deleteDoc(doc(db, 'users', uid, 'history', d.id))));
    await deleteDoc(doc(db, 'users', uid, 'progress', 'data'));
    await deleteDoc(doc(db, 'users', uid));
    // 2. Eliminar usuario de Firebase Auth
    await deleteUser(user);
    // 3. Limpiar estado local y redirigir a home
    setUser(null);
    setIsPremium(false);
    setTestHistory([]);
    setFailedQuestions([]);
    setFavoriteQuestions([]);
    setDoubtQuestions([]);
    setConvocatoria(null);
    setCurrentView('home');
  } catch (error) {
    if (error.code === 'auth/requires-recent-login') {
      showAlert('Reautenticación necesaria', 'Por seguridad, cierra sesión, vuelve a entrar y repite la operación.', 'info');
    } else {
      showAlert('Error', 'No se pudo eliminar la cuenta. Escríbenos a perezperezleocadio@gmail.com.', 'error');
    }
  }
};

  const fetchUserProfileData = async () => {
    if (!user) return;
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) setUserProfileData(userDoc.data());
    } catch (e) {}
  };

  // ==================== FUNCIONES DEL TEST ====================
  const toggleFavorite = async (questionId) => {
    if (!user) return;
    const isFavorite = favoriteQuestions.includes(questionId);
    const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
    try {
      if (isFavorite) {
        setFavoriteQuestions(prev => prev.filter(id => id !== questionId));
        await setDoc(progressRef, { favoriteIds: arrayRemove(questionId) }, { merge: true });
      } else {
  setFavoriteQuestions(prev => [...prev, questionId]);
  await setDoc(progressRef, { favoriteIds: arrayUnion(questionId) }, { merge: true });
  setActionToast({ text: '⭐ Guardada en favoritas', color: '#FFB300' });
  setTimeout(() => setActionToast(null), 2200);
}
    // eslint-disable-next-line no-unused-vars
    } catch (error) {}
  };

  const prepareAndStartTest = (sourceQuestions, mode) => {
    const isOfficial = mode === 'official';
    const isReview = mode === 'failed';
    const isFavorites = mode === 'favorites';

    let filteredQuestions = sourceQuestions;
    if (!isReview && !isOfficial && !isFavorites && selectedBlock !== 'Todos') {
      filteredQuestions = sourceQuestions.filter(q => q.bloque === selectedBlock);
    }

    if (filteredQuestions.length === 0) {
      showAlert('Sin preguntas', 'No hay preguntas disponibles para este modo o bloque seleccionado.', 'info');
      return;
    }

    const testLength = isOfficial ? (convocatoria === 'logirail' ? 20 : 60) : TEST_LENGTH;
    const duration = isOfficial ? 90 * 60 : TEST_DURATION_SECONDS;

    const questionsToPick = Math.min(filteredQuestions.length, testLength);
    const shuffled = shuffleArray(filteredQuestions);
    let selected = shuffled.slice(0, questionsToPick);
    
    selected = selected.map(q => {
      let opcionesMezcladas = q.opciones.map((texto, index) => ({ texto, esCorrecta: index === q.correcta }));
      for (let i = opcionesMezcladas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opcionesMezcladas[i], opcionesMezcladas[j]] = [opcionesMezcladas[j], opcionesMezcladas[i]];
      }
      const nuevaCorrecta = opcionesMezcladas.findIndex(opt => opt.esCorrecta);
      return { ...q, opciones: opcionesMezcladas.map(opt => opt.texto), correcta: nuevaCorrecta };
    });

    setIsOfficialMode(isOfficial);
    setIsReviewMode(isReview || isFavorites); 
    setTestTypeInfo(mode);
    setCurrentQuestions(selected);
    setCurrentQuestionIndex(0);
    setTestResult({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });
    setShowExplanation(false);
    setTimeLeft(duration); 
    setUserAnswers(new Array(questionsToPick).fill(null)); 
    setCurrentView('test');
  };

  const startOfficialTest = () => {
    if (!isPremium) { setCurrentView('paywall'); return; }
    updateStreak();
    const minQ = convocatoria === 'logirail' ? 20 : 60;
    if (!allQuestions || allQuestions.length < minQ) { showAlert('Banco insuficiente', `Se necesitan al menos ${minQ} preguntas para el simulacro oficial.`, 'error'); return; }
    prepareAndStartTest(allQuestions, 'official');
  };

  const startNewTest = () => {
    if (!allQuestions || allQuestions.length === 0) return;
    updateStreak();
    prepareAndStartTest(allQuestions, 'random');
  };

  const startFailedTest = () => {
    if (failedQuestions.length === 0) return;
    updateStreak();
    const failedQuestionsData = allQuestions.filter(q => failedQuestions.includes(q.id));
    prepareAndStartTest(failedQuestionsData, 'failed');
  };

  const startFavoritesTest = () => {
    if (favoriteQuestions.length === 0) return;
    const favoriteQuestionsData = allQuestions.filter(q => favoriteQuestions.includes(q.id));
    prepareAndStartTest(favoriteQuestionsData, 'favorites');
  };

  // ── Racha de estudio ───────────────────────────────────────
  const updateStreak = () => {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('opo_last_study');
    const currentStreak = parseInt(localStorage.getItem('opo_streak') || '0');
    if (lastDate === today) return;
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const newStreak = lastDate === yesterday.toDateString() ? currentStreak + 1 : 1;
    localStorage.setItem('opo_last_study', today);
    localStorage.setItem('opo_streak', String(newStreak));
    setStreak(newStreak);
    // Sincronizar racha con Firestore
    if (user) {
      setDoc(doc(db, 'users', user.uid), { streak: newStreak, lastStudyDate: today }, { merge: true }).catch(() => {});
    }
    if (newStreak > 1) {
      setStreakToast({ days: newStreak });
      setTimeout(() => setStreakToast(null), 3500);
    }
  };

  // ── Notificaciones ───────────────────────────────────────
  const requestNotifications = async () => {
    try {
      const permission = await Notification.requestPermission();
      setNotifPermission(permission);
    } catch (e) {
      console.error('Error solicitando notificaciones:', e);
    }
  };

  // ── Preguntas dudosas ────────────────────────────────────
  const toggleDoubt = async (questionId) => {
    if (!user) return;
    const isDoubt = doubtQuestions.includes(questionId);
    const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
    try {
      if (isDoubt) {
        setDoubtQuestions(prev => prev.filter(id => id !== questionId));
        await setDoc(progressRef, { doubtIds: arrayRemove(questionId) }, { merge: true });
      } else {
  setDoubtQuestions(prev => [...prev, questionId]);
  await setDoc(progressRef, { doubtIds: arrayUnion(questionId) }, { merge: true });
  setActionToast({ text: 'Pregunta marcada como duda ❓', color: '#fbbf24' });
  setTimeout(() => setActionToast(null), 2200);
}
    } catch (e) {}
  };

  const startFlashcardTest = () => {
    if (!allQuestions || allQuestions.length === 0) return;
    updateStreak();
    setIsFlashcardMode(true);
    setFlashcardRevealed(false);
    setFlashcardScore({ knew: 0, didntKnow: 0 });
    prepareAndStartTest(allQuestions, 'flashcard');
  };

  const startDoubtTest = () => {
    if (doubtQuestions.length === 0) return;
    const doubtData = allQuestions.filter(q => doubtQuestions.includes(q.id));
    prepareAndStartTest(doubtData, 'doubts');
  };

  const startPsicoTest = () => {
    updateStreak();
    const PSICO_LENGTH = 20;
    const shuffled = shuffleArray(preguntasPsicotecnicos);
    const selected = shuffled.slice(0, PSICO_LENGTH).map(q => {
      let opcionesMezcladas = q.opciones.map((texto, index) => ({ texto, esCorrecta: index === q.correcta }));
      for (let i = opcionesMezcladas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opcionesMezcladas[i], opcionesMezcladas[j]] = [opcionesMezcladas[j], opcionesMezcladas[i]];
      }
      const nuevaCorrecta = opcionesMezcladas.findIndex(opt => opt.esCorrecta);
      return { ...q, opciones: opcionesMezcladas.map(opt => opt.texto), correcta: nuevaCorrecta };
    });
    setIsOfficialMode(false);
    setIsReviewMode(false);
    setTestTypeInfo('psico');
    setCurrentQuestions(selected);
    setCurrentQuestionIndex(0);
    setTestResult({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });
    setShowExplanation(false);
    setTimeLeft(25 * 60); // 25 minutos para 20 preguntas psicotécnicas
    setUserAnswers(new Array(PSICO_LENGTH).fill(null));
    setCurrentView('test');
  };

  // ── Compartir resultado ──────────────────────────────────
  const shareResult = async () => {
    const emoji = testResult.percentage >= 50 ? '✅' : '📚';
    const text = `${emoji} He obtenido un ${testResult.percentage}% en el simulacro OPE Renfe 2026 con El Opositor.\n🚂 ¡A por la plaza! El Opositor`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Mi resultado OPE Renfe 2026', text, url: 'https://play.google.com/store/apps/details?id=com.leo.elopositor' }); }
      catch(e) {}
    } else {
      try {
        await navigator.clipboard.writeText(text);
        showAlert('¡Copiado!', 'Resultado copiado al portapapeles. ¡Compártelo donde quieras!', 'success');
      } catch(e) {}
    }
  };

  const handleOptionClick = (index) => {
    if (isOfficialMode) {
      const newAnswers = [...userAnswers];
      newAnswers[currentQuestionIndex] = index;
      setUserAnswers(newAnswers);
    } else {
      if (showExplanation) return;
      const newAnswers = [...userAnswers];
      newAnswers[currentQuestionIndex] = index;
      setUserAnswers(newAnswers);
      setShowExplanation(true);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowExplanation(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishTestAndSave();
    }
  };

  const finishTestAndSave = async () => {
    setIsSaving(true);
    const actualTestLength = currentQuestions.length;
    let correct = 0, incorrect = 0, blank = 0;

    currentQuestions.forEach((q, idx) => {
      const ans = userAnswers[idx];
      if (ans === null || ans === undefined) blank++;
      else if (ans === q.correcta) correct++;
      else incorrect++;
    });

    let rawScore = correct;
    if (isOfficialMode && convocatoria !== 'logirail') rawScore = correct - (incorrect * 0.333);
    const finalScoreRaw = Math.max(0, rawScore);
    const percentage = Math.round((finalScoreRaw / actualTestLength) * 100);
    
    setTestResult({ correct, incorrect, blank, rawScore: finalScoreRaw, percentage });
    
    const timeLimit = isOfficialMode ? 90 * 60 : TEST_DURATION_SECONDS;
    const timeSpent = timeLimit - timeLeft; 
    
    let testTypeLabel = 'Test Aleatorio';
    if (testTypeInfo === 'official') testTypeLabel = 'Simulacro Oficial';
    else if (testTypeInfo === 'failed') testTypeLabel = 'Repaso Falladas';
    else if (testTypeInfo === 'favorites') testTypeLabel = 'Test Favoritas';
    else if (testTypeInfo === 'doubts') testTypeLabel = 'Repaso Dudosas';
    else if (testTypeInfo === 'flashcard') testTypeLabel = 'Modo Flashcard';
    else if (testTypeInfo === 'psico') testTypeLabel = 'Test Psicotécnico';
    else if (selectedBlock !== 'Todos') testTypeLabel = `Tema: ${selectedBlock}`;

    const blockStats = {};
    currentQuestions.forEach((q, idx) => {
      if (!blockStats[q.bloque]) blockStats[q.bloque] = { total: 0, correct: 0 };
      blockStats[q.bloque].total += 1;
      if (userAnswers[idx] === q.correcta) blockStats[q.bloque].correct += 1;
    });

    const newRecord = {
      date: new Date().toISOString(),
      score: correct, 
      total: actualTestLength,
      percentage: percentage,
      type: testTypeLabel,
      timeSpent: timeSpent,
      blockStats: blockStats 
    };

    if (user) {
      try {
        const historyRef = collection(db, 'users', user.uid, 'history');
        await addDoc(historyRef, newRecord);

        const newFailedIds = [];
        const resolvedFailedIds = [];
        currentQuestions.forEach((q, idx) => {
          const ans = userAnswers[idx];
          if (ans === q.correcta) {
            if (failedQuestions.includes(q.id)) resolvedFailedIds.push(q.id);
          } else if (ans !== null && ans !== undefined) { 
            if (!failedQuestions.includes(q.id)) newFailedIds.push(q.id);
          }
        });

        const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
        if (newFailedIds.length > 0) {
          await setDoc(progressRef, { failedIds: arrayUnion(...newFailedIds) }, { merge: true }).catch(() => {});
        }
        if (resolvedFailedIds.length > 0) {
          await setDoc(progressRef, { failedIds: arrayRemove(...resolvedFailedIds) }, { merge: true }).catch(() => {});
        }
      } catch (error) {
      }
    }
    
    setIsSaving(false);

    // ==========================================
    // GATILLO ADMOB: ANUNCIO INTERSTICIAL
    // ==========================================
    if (!isPremium) {
      try {
        // ID Oficial de Pruebas de Google (Intersticial Android)
        // Cambiar por tu ID real en Producción: ca-app-pub-TU_PUBLISHER/TU_BLOQUE
        await AdMob.prepareInterstitial({
          adId: 'ca-app-pub-3940256099942544/1033173712', 
          isTesting: true // Medida de seguridad extra
        });
        await AdMob.showInterstitial();
      } catch (adError) {
        // Si no hay internet o falla el anuncio, ignoramos el error para no bloquear al usuario
        console.log('El anuncio no pudo cargar en este momento:', adError);
      }
    }
    // ==========================================

    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const calculateBlockStats = () => {
    const stats = {};
    availableBlocks.filter(b => b !== 'Todos').forEach(block => {
      stats[block] = { total: 0, correct: 0, percentage: 0 };
    });

    testHistory.forEach(test => {
      if (test.blockStats) {
        Object.keys(test.blockStats).forEach(block => {
          if (stats[block]) {
            stats[block].total += test.blockStats[block].total;
            stats[block].correct += test.blockStats[block].correct;
          }
        });
      }
    });

    Object.keys(stats).forEach(block => {
      if (stats[block].total > 0) {
        stats[block].percentage = Math.round((stats[block].correct / stats[block].total) * 100);
      }
    });

    return Object.entries(stats)
      .map(([name, data]) => ({ name, ...data }))
      .filter(block => block.total > 0) 
      .sort((a, b) => b.percentage - a.percentage || b.total - a.total);
  };

  // Calculamos el espacio fijo de 65px al instante, sin esperar a AdMob
  const viewsWithMenu = ['selector', 'menu', 'history', 'profile', 'resources', 'results', 'review'];


  const hasAdSpace = viewsWithMenu.includes(currentView) && !isPremium && !showSearch;
  const topOffset = hasAdSpace ? '65px' : '0px'; // 65px exactos e infalibles


  // ==================== ESTILOS GLOBALES ====================
  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; max-width: 100vw; margin: 0; padding: 0; }
    * { box-sizing: border-box; min-width: 0; }
    body { font-family: 'Nunito', system-ui, sans-serif; }
    .opo-title { font-family: 'Sora', system-ui; }
    @keyframes opoSpin { to { transform: rotate(360deg); } }
    @keyframes opoPulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes toastSlideUp { from { opacity:0; transform:translateX(-50%) translateY(20px) scale(0.95); } to { opacity:1; transform:translateX(-50%) translateY(0) scale(1); } }
    .opo-streak-toast { position:fixed; bottom:6rem; left:50%; transform:translateX(-50%); z-index:500; background:linear-gradient(135deg,rgba(255,179,0,0.97),rgba(255,140,0,0.97)); border-radius:99px; padding:0.65rem 1.4rem; display:flex; align-items:center; gap:0.5rem; font-family:'Sora',system-ui; font-weight:800; font-size:0.88rem; color:#1a1200; box-shadow:0 8px 32px rgba(255,179,0,0.45); animation:toastSlideUp 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards; white-space:nowrap; pointer-events:none; }
    .opo-spin { animation: opoSpin 1s linear infinite; }
    .opo-pulse { animation: opoPulse 2s ease-in-out infinite; }
    .opo-card { background: #161d35; border-radius: 24px; border: 1px solid rgba(121,134,203,0.18); overflow: hidden; }
    .opo-card-white { background: #1e2642; border-radius: 20px; border: 1px solid rgba(121,134,203,0.15); }
    .opo-header { background: #283593; padding: 1.5rem 1.25rem; color: white; }
    .opo-btn-primary { background: #283593; color: white; font-family: 'Sora', system-ui; font-weight: 700; border: none; border-radius: 14px; cursor: pointer; transition: background 0.2s, transform 0.1s; }
    .opo-btn-primary:hover:not(:disabled) { background: #1a237e; transform: translateY(-1px); }
    .opo-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .opo-btn-gold { background: #FFB300; color: #1a1200; font-family: 'Sora', system-ui; font-weight: 800; border: none; border-radius: 14px; cursor: pointer; transition: background 0.2s, transform 0.1s; }
    .opo-btn-gold:hover:not(:disabled) { background: #FFC933; transform: translateY(-1px); }
    .opo-btn-gold:disabled { opacity: 0.5; cursor: not-allowed; }
    .opo-btn-outline { background: transparent; color: #7986CB; font-family: 'Sora', system-ui; font-weight: 700; border: 1.5px solid rgba(121,134,203,0.4); border-radius: 14px; cursor: pointer; transition: all 0.2s; }
    .opo-btn-outline:hover { background: rgba(121,134,203,0.1); border-color: #7986CB; }
    .opo-btn-danger { background: rgba(226,75,74,0.15); color: #f87171; font-family: 'Sora', system-ui; font-weight: 700; border: 1.5px solid rgba(226,75,74,0.3); border-radius: 14px; cursor: pointer; transition: all 0.2s; }
    .opo-btn-danger:hover:not(:disabled) { background: rgba(226,75,74,0.25); }
    .opo-btn-danger:disabled { opacity: 0.4; cursor: not-allowed; }
    .opo-input { background: rgba(255,255,255,0.06); border: 1.5px solid rgba(121,134,203,0.25); border-radius: 12px; color: white; padding: 0.75rem 1rem; font-family: 'Nunito', system-ui; font-size: 0.95rem; outline: none; width: 100%; transition: border-color 0.2s; }
    .opo-input:focus { border-color: #7986CB; }
    .opo-input::placeholder { color: rgba(255,255,255,0.25); }
    .opo-stat { background: rgba(40,53,147,0.35); border-radius: 12px; border: 1px solid rgba(121,134,203,0.15); padding: 0.6rem 0.3rem; text-align: center; overflow: hidden; }
    .opo-stat-label { color: rgba(255,255,255,0.4); font-size: 0.58rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; display: block; margin-bottom: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .opo-stat-value { font-family: 'Sora', system-ui; font-size: 1.2rem; font-weight: 800; color: white; line-height: 1; }
    .opo-badge { display: inline-flex; align-items: center; font-size: 0.68rem; font-weight: 700; padding: 0.25rem 0.65rem; border-radius: 99px; letter-spacing: 0.06em; text-transform: uppercase; }
    .opo-badge-gold { background: rgba(255,179,0,0.15); color: #FFB300; border: 1px solid rgba(255,179,0,0.3); }
    .opo-badge-blue { background: rgba(40,53,147,0.5); color: #7986CB; border: 1px solid rgba(121,134,203,0.3); }
    .opo-badge-red { background: rgba(226,75,74,0.15); color: #f87171; border: 1px solid rgba(226,75,74,0.3); }
    .opo-badge-green { background: rgba(99,153,34,0.15); color: #86efac; border: 1px solid rgba(99,153,34,0.3); }
    .opo-divider { height: 1px; background: rgba(121,134,203,0.12); margin: 1.5rem 0; }
    .opo-logo { display: flex; align-items: center; gap: 0.65rem; }
    .opo-logo-text { font-family: 'Sora', system-ui; font-size: 1.25rem; font-weight: 800; color: white; letter-spacing: -0.02em; }
    .opo-logo-dot { color: #FFB300; }
    select.opo-input option { background: #1e2642; color: white; }
    .opo-progress-bar { height: 6px; background: rgba(121,134,203,0.15); border-radius: 99px; overflow: hidden; }
    .opo-progress-fill { height: 100%; background: #283593; border-radius: 99px; transition: width 0.5s ease; }
    .opo-answer-btn { width: 100%; text-align: left; padding: 1rem 1.1rem; border-radius: 14px; border: 1.5px solid rgba(121,134,203,0.2); background: rgba(40,53,147,0.15); color: rgba(255,255,255,0.8); font-family: 'Nunito', system-ui; font-size: 0.95rem; cursor: pointer; transition: all 0.18s; display: flex; align-items: flex-start; gap: 0.75rem; }
    .opo-answer-btn:hover:not(:disabled) { border-color: #7986CB; background: rgba(40,53,147,0.35); color: white; }
    .opo-answer-btn.selected { border-color: #FFB300; background: rgba(255,179,0,0.1); color: #FFB300; font-weight: 700; }
    .opo-answer-btn.correct { border-color: #4ade80; background: rgba(74,222,128,0.08); color: #86efac; font-weight: 700; }
    .opo-answer-btn.incorrect { border-color: #f87171; background: rgba(248,113,113,0.08); color: #fca5a5; font-weight: 700; }
    .opo-answer-btn.disabled { opacity: 0.35; cursor: not-allowed; }
    .opo-letter { width: 30px; height: 30px; min-width: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.8rem; background: rgba(121,134,203,0.2); color: #7986CB; transition: all 0.18s; font-family: 'Sora', system-ui; }
    .opo-answer-btn:hover:not(:disabled) .opo-letter { background: #283593; color: white; }
.opo-answer-btn.selected .opo-letter { background: rgba(255,179,0,0.2); color: #FFB300; }
    .opo-answer-btn.correct .opo-letter { background: rgba(74,222,128,0.2); color: #4ade80; }
    .opo-answer-btn.incorrect .opo-letter { background: rgba(248,113,113,0.2); color: #f87171; }
    .opo-timer-ok { font-family: 'Sora', system-ui; font-weight: 700; color: #7986CB; background: rgba(40,53,147,0.3); border: 1.5px solid rgba(121,134,203,0.25); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; }
    .opo-timer-warn { font-family: 'Sora', system-ui; font-weight: 700; color: #f87171; background: rgba(248,113,113,0.1); border: 1.5px solid rgba(248,113,113,0.35); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; animation: opoPulse 1.5s ease-in-out infinite; }
    .opo-screen { 
      min-height: 100vh; 
      background: #0f1429; 
      padding-top: var(--ad-banner-offset, 0px);

      padding-top: calc(${topOffset} + env(safe-area-inset-top, 0px) + 0.75rem);
      padding-bottom: 6rem;
      padding-left: 0.75rem;
      padding-right: 0.75rem;
      overflow-x: hidden; 
      width: 100%; 
    }
    .opo-resource-link { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.25rem; border-radius: 16px; border: 1px solid rgba(121,134,203,0.18); background: rgba(40,53,147,0.15); text-decoration: none; transition: all 0.2s; }
    .opo-resource-link:hover { border-color: #7986CB; background: rgba(40,53,147,0.3); }
    .opo-resource-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    @keyframes modalIn { from { opacity:0; transform:scale(0.92) translateY(12px); } to { opacity:1; transform:scale(1) translateY(0); } }
    .opo-overlay { position:fixed; inset:0; background:rgba(5,8,20,0.85); z-index:9999; display:flex; align-items:center; justify-content:center; padding:1.25rem; backdrop-filter:blur(6px); }
    .opo-modal-box { background:#1a2240; border-radius:20px; border:1px solid rgba(121,134,203,0.25); max-width:380px; width:100%; padding:2rem 1.75rem 1.5rem; animation:modalIn 0.22s ease; text-align:center; }
    .opo-modal-ic { width:58px; height:58px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 1rem; font-size:1.6rem; }
    .opo-modal-ic.info    { background:rgba(121,134,203,0.15); }
    .opo-modal-ic.warning { background:rgba(255,179,0,0.12); }
    .opo-modal-ic.success { background:rgba(74,222,128,0.12); }
    .opo-modal-ic.error   { background:rgba(248,113,113,0.12); }
    .opo-modal-ic.delete  { background:rgba(248,113,113,0.12); }
    .opo-modal-ic.exit    { background:rgba(255,179,0,0.12); }
    .opo-modal-ic.time    { background:rgba(255,179,0,0.12); }
    .opo-modal-title { font-family:'Sora',system-ui; font-size:1.1rem; font-weight:800; color:white; margin:0 0 0.5rem; }
    .opo-modal-msg { font-size:0.88rem; color:rgba(255,255,255,0.55); line-height:1.65; margin:0 0 1.5rem; }
    .opo-modal-btns { display:flex; gap:0.6rem; justify-content:center; }
    .opo-mbtn-ok  { flex:1; background:#FFB300; color:#1a1200; font-family:'Sora',system-ui; font-weight:800; border:none; border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:background 0.2s; }
    .opo-mbtn-ok:hover  { background:#FFC933; }
    .opo-mbtn-del { flex:1; background:rgba(226,75,74,0.15); color:#f87171; font-family:'Sora',system-ui; font-weight:800; border:1.5px solid rgba(226,75,74,0.4); border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:all 0.2s; }
    .opo-mbtn-del:hover { background:rgba(226,75,74,0.28); }
    .opo-mbtn-cancel { flex:1; background:rgba(255,255,255,0.05); color:rgba(255,255,255,0.45); font-family:'Sora',system-ui; font-weight:700; border:1.5px solid rgba(255,255,255,0.1); border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:all 0.2s; }
    .opo-mbtn-cancel:hover { background:rgba(255,255,255,0.1); color:white; }
  `;

 // ==================== COMPONENTE MODAL ====================
  const ICONS = { info:'ℹ️', warning:'⚠️', success:'✅', error:'❌', delete:'🗑️', exit:'🚪', time:'⏱️' };
  
  // Usamos useCallback para anclar la ventana y que el cronómetro del test 
  // no la destruya y reconstruya cada segundo (eliminando el parpadeo en bucle).
  const OpoModal = React.useCallback(() => {
    if (!modal) return null;
    const isDestructive = modal.icon === 'delete' || modal.icon === 'exit';
    return (
      <div className="opo-overlay" onClick={modal.type === 'alert' ? modal.onConfirm : undefined}>
        <div className="opo-modal-box" onClick={e => e.stopPropagation()}>
          <div className={`opo-modal-ic ${modal.icon || 'info'}`}>{ICONS[modal.icon] || '💬'}</div>
          <p className="opo-modal-title">{modal.title}</p>
          <p className="opo-modal-msg">{modal.message}</p>
          <div className="opo-modal-btns">
            {modal.type === 'alert' && (
              <button className="opo-mbtn-ok" onClick={modal.onConfirm}>Entendido</button>
            )}
            {modal.type === 'confirm' && (<>
              <button className="opo-mbtn-cancel" onClick={modal.onCancel}>{modal.cancelText}</button>
              <button className={isDestructive ? 'opo-mbtn-del' : 'opo-mbtn-ok'} onClick={modal.onConfirm}>{modal.confirmText}</button>
            </>)}
          </div>
        </div>
      </div>
    );
  }, [modal]);
  
// ==================== COMPONENTE BOTTOM NAV GLOBAL ====================
  const BottomNav = () => {
  const navBottom = adMobReady && !isPremium ? 68 : 0;

return (
  <div style={{
    position: 'fixed',
    bottom: navBottom,
    left: 0, right: 0, zIndex: 200,
    background: 'rgba(15,20,41,0.97)',
    borderTop: '1px solid rgba(121,134,203,0.15)',
    backdropFilter: 'blur(16px)',
    display: 'flex', alignItems: 'center',
    paddingTop: '0.6rem',
    paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom, 0px))',
    // 👇 fuerza GPU layer propio — evita que transforms de framer-motion rompan el fixed
    transform: 'translateZ(0)',
    WebkitTransform: 'translateZ(0)',
    willChange: 'transform',
  }}>
        {[
          { icon: <HomeIcon size={22} />, label: 'Inicio', action: () => setCurrentView('selector'), active: currentView === 'selector' },
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>, label: 'Buscar', action: () => setShowSearch(true), active: showSearch },
          { icon: <BarChart3 size={22} />, label: 'Stats', action: () => setCurrentView('history'), active: currentView === 'history' || currentView === 'results' || currentView === 'review' },
          { icon: <UserCircle size={22} />, label: 'Perfil', action: () => setCurrentView('profile'), active: currentView === 'profile' },
        ].map((tab, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.82 }}
            onClick={tab.action}
            style={{
              flex: 1, background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
              padding: '0.4rem 0',
              color: tab.active ? '#FFB300' : 'rgba(255,255,255,0.35)',
              fontFamily: "'Nunito', system-ui", fontSize: '0.62rem', fontWeight: 700,
              transition: 'color 0.15s',
            }}
          >
            {tab.icon}
            {tab.label}
          </motion.button>
        ))}
      </div>
    );
  };


    return (
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0, right: 0, zIndex: 200,
        background: 'rgba(15,20,41,0.97)',
        borderTop: '1px solid rgba(121,134,203,0.15)',
        backdropFilter: 'blur(16px)',
        display: 'flex', alignItems: 'center',
        paddingTop: '0.6rem',
        // Menú limpio, pegado al suelo, solo respeta el área táctil natural del móvil
        paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom, 0px))',
      }}>
        {[
          { icon: <HomeIcon size={22} />, label: 'Inicio', action: () => setCurrentView('selector'), active: currentView === 'selector' },
          { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>, label: 'Buscar', action: () => setShowSearch(true), active: showSearch },
          { icon: <BarChart3 size={22} />, label: 'Stats', action: () => setCurrentView('history'), active: currentView === 'history' || currentView === 'results' || currentView === 'review' },
          { icon: <UserCircle size={22} />, label: 'Perfil', action: () => setCurrentView('profile'), active: currentView === 'profile' },
        ].map((tab, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.82 }}
            onClick={tab.action}
            style={{
              flex: 1, background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
              padding: '0.4rem 0',
              color: tab.active ? '#FFB300' : 'rgba(255,255,255,0.35)',
              fontFamily: "'Nunito', system-ui", fontSize: '0.62rem', fontWeight: 700,
              transition: 'color 0.15s',
            }}
          >
            {tab.icon}
            {tab.label}
          </motion.button>
        ))}
      </div>
    );
  };

  // ==================== RENDERIZADO DE VISTAS ====================

  // VISTA HOME — landing page pública
  if (currentView === 'aviso')      return <AvisoLegal onBack={() => setCurrentView('profile')} />;
  if (currentView === 'privacidad') return <Privacidad onBack={() => setCurrentView('profile')} />;
  if (currentView === 'terminos')   return <Terminos onBack={() => setCurrentView('profile')} />;
  if (currentView === 'soporte')    return <Soporte onBack={() => setCurrentView('profile')} />;

  if (currentView === 'home') {
    return <HomePage onGoToLogin={() => { setIsLoginView(true); setCurrentView('login'); }} onGoToRegister={() => { setIsLoginView(false); setCurrentView('login'); }} />;
  }

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', system-ui" }}>
        <style>{globalStyles}</style>
        <motion.svg
          viewBox="0 0 72 72" width="60" height="60"
          style={{ marginBottom: '1rem' }}
          xmlns="http://www.w3.org/2000/svg"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M36 8 L58 8 Q64 8 64 14 L64 46 Q64 60 36 68 Q8 60 8 46 L8 14 Q8 8 14 8 Z" fill="#283593"/>
          <path d="M14 8 L58 8 L58 19 L36 27 L14 19 Z" fill="#FFB300"/>
          <text x="36" y="52" textAnchor="middle" fill="#FFB300" fontSize="18" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
        </motion.svg>
        <Loader2 className="opo-spin" size={28} color="#7986CB" style={{ marginBottom: '1rem' }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>Cargando El Opositor...</p>
      </div>
    );
  }

  // VISTA 0: LOGIN / RECUPERAR CONTRASEÑA / VERIFICACIÓN PENDIENTE
  if (currentView === 'login') {
    const LogoSVG = () => (
      <svg viewBox="0 0 72 72" width="64" height="64" style={{ margin: '0 auto 1rem', display: 'block' }} xmlns="http://www.w3.org/2000/svg">
        <path d="M36 8 L58 8 Q64 8 64 14 L64 46 Q64 60 36 68 Q8 60 8 46 L8 14 Q8 8 14 8 Z" fill="#1a237e"/>
        <path d="M14 8 L58 8 L58 19 L36 27 L14 19 Z" fill="#FFB300"/>
        <text x="36" y="52" textAnchor="middle" fill="#FFB300" fontSize="18" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
      </svg>
    );

    // ── Verificación de email pendiente tras el registro ──────────────────────
    if (pendingVerification) {
      return (
        <>
          <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <style>{globalStyles}</style>
            <div className="opo-card" style={{ maxWidth: '420px', width: '100%' }}>
              <div style={{ textAlign: 'center', padding: '2.5rem 2rem 2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
                <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                  Confirma tu correo
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Te hemos enviado un enlace de verificación a <strong style={{ color: 'rgba(255,255,255,0.8)' }}>{email}</strong>. Revisa tu bandeja de entrada y la carpeta de spam.
                </p>
                <div style={{ background: 'rgba(40,53,147,0.3)', border: '1px solid rgba(121,134,203,0.2)', borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1.5rem', fontSize: '0.83rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
                  Una vez verificado tu correo, vuelve aquí e inicia sesión normalmente.
                </div>
                <button onClick={() => { setPendingVerification(false); setIsLoginView(true); }}
                  className="opo-btn-gold" style={{ width: '100%', padding: '0.95rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  Ir a Iniciar sesión
                </button>
              </div>
            </div>
          </div>
          <OpoModal />
        </>
      );
    }

    // ── Recuperar contraseña ──────────────────────────────────────────────────
    if (isForgotPassword) {
      return (
        <>
          <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <style>{globalStyles}</style>
            <div className="opo-card" style={{ maxWidth: '420px', width: '100%' }}>
              <div className="opo-header" style={{ textAlign: 'center', padding: '2.5rem 2rem 1.5rem' }}>
                <LogoSVG />
                <h1 className="opo-title" style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.3rem' }}>Recuperar contraseña</h1>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.83rem', margin: 0 }}>Te enviaremos un enlace a tu correo</p>
              </div>

              <div style={{ padding: '1.5rem 2rem 2rem' }}>
                {forgotMessage.text && (
                  <div style={{
                    background: forgotMessage.type === 'success' ? 'rgba(74,222,128,0.1)' : 'rgba(226,75,74,0.12)',
                    border: `1px solid ${forgotMessage.type === 'success' ? 'rgba(74,222,128,0.3)' : 'rgba(226,75,74,0.3)'}`,
                    borderRadius: '10px', padding: '0.75rem 1rem',
                    color: forgotMessage.type === 'success' ? '#86efac' : '#f87171',
                    fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center', lineHeight: 1.5
                  }}>
                    {forgotMessage.text}
                  </div>
                )}

                <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                      className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="tu@email.com" />
                  </div>
                  <button type="submit" disabled={isSendingReset} className="opo-btn-gold"
                    style={{ padding: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    {isSendingReset ? <Loader2 size={18} className="opo-spin" /> : 'Enviar enlace de recuperación'}
                  </button>
                </form>

                <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginTop: '1.25rem' }}>
                  <button onClick={() => { setIsForgotPassword(false); setForgotMessage({ type: '', text: '' }); setForgotEmail(''); }}
                    style={{ background: 'none', border: 'none', color: '#FFB300', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>
                    ← Volver al inicio de sesión
                  </button>
                </p>
              </div>
            </div>
          </div>
          <OpoModal />
        </>
      );
    }

    // ── Login / Registro normal ───────────────────────────────────────────────
    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <style>{globalStyles}</style>
          <button onClick={() => setCurrentView('home')}
            style={{ position: 'absolute', top: '1.25rem', left: '1.25rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.9rem', color: 'rgba(255,255,255,0.55)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', fontFamily: "'Nunito', system-ui", fontWeight: 700, zIndex: 10 }}>
            ← Volver
          </button>
          <motion.div
            className="opo-card"
            style={{ maxWidth: '420px', width: '100%' }}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="opo-header" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
              <LogoSVG />
              <h1 className="opo-title" style={{ fontSize: '1.9rem', fontWeight: 800, margin: '0 0 0.3rem', letterSpacing: '-0.03em' }}>El Opositor</h1>
              <p style={{ color: '#FFB300', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>El Opositor</p>
            </div>

            <div style={{ padding: '2rem' }}>

              {/* Indicador de paso (solo en registro) */}
              {!isLoginView && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  {[1, 2].map(n => (
                    <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: registerStep >= n ? '#FFB300' : 'rgba(255,255,255,0.08)',
                        color: registerStep >= n ? '#1a1200' : 'rgba(255,255,255,0.3)',
                        fontSize: '0.8rem', fontWeight: 800, transition: 'all 0.3s',
                        fontFamily: "'Sora', system-ui",
                      }}>{n}</div>
                      {n < 2 && <div style={{ width: '32px', height: '2px', background: registerStep > 1 ? '#FFB300' : 'rgba(255,255,255,0.1)', transition: 'all 0.3s', borderRadius: '2px' }} />}
                    </div>
                  ))}
                </div>
              )}

              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center' }}>
                {isLoginView ? 'Inicia sesión' : (registerStep === 1 ? 'Crea tu cuenta gratis' : 'Cuéntanos un poco')}
              </h2>

              {authError && (
                <div style={{ background: 'rgba(226,75,74,0.12)', border: '1px solid rgba(226,75,74,0.3)', borderRadius: '10px', padding: '0.75rem 1rem', color: '#f87171', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>

                {/* ── LOGIN o REGISTRO PASO 1 ── */}
                {(isLoginView || registerStep === 1) && (
                  <>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                        className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="tu@email.com" />
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                        className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="••••••••" minLength={6} />
                    </div>
                    {!isLoginView && (
                      <div style={{ position: 'relative' }}>
                        <KeyRound size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                        <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                          className="opo-input" style={{ paddingLeft: '2.5rem', borderColor: confirmPassword && confirmPassword !== password ? 'rgba(248,113,113,0.5)' : '' }}
                          placeholder="Repite la contraseña" minLength={6} />
                        {confirmPassword && confirmPassword !== password && (
                          <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: '#f87171' }}>✗</span>
                        )}
                        {confirmPassword && confirmPassword === password && (
                          <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: '#4ade80' }}>✓</span>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* ── REGISTRO PASO 2: PERFIL ── */}
                {!isLoginView && registerStep === 2 && (
                  <>
                    {/* Nombre */}
                    <div style={{ position: 'relative' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      <input type="text" value={registerProfile.nombre} onChange={e => setRegisterProfile(p => ({ ...p, nombre: e.target.value }))}
                        className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="Tu nombre (opcional)" />
                    </div>

                    {/* ¿Qué oposición? */}
                    <div>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Qué oposición te interesa? <span style={{ color: 'rgba(255,255,255,0.25)', fontWeight: 400, textTransform: 'none' }}>(puedes elegir varias)</span></p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {['Renfe OPE Comercial', 'LogiRAIL', 'AGE / Estado', 'Sanidad', 'Educación', 'Otra'].map(op => {
                          const sel = registerProfile.oposiciones.includes(op);
                          return (
                            <button key={op} type="button" onClick={() => setRegisterProfile(p => ({ ...p, oposiciones: sel ? p.oposiciones.filter(x => x !== op) : [...p.oposiciones, op] }))}
                              style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                                background: sel ? 'rgba(255,179,0,0.15)' : 'rgba(255,255,255,0.05)',
                                borderColor: sel ? 'rgba(255,179,0,0.5)' : 'rgba(255,255,255,0.1)',
                                color: sel ? '#FFB300' : 'rgba(255,255,255,0.45)',
                              }}>{sel ? '✓ ' : ''}{op}</button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ¿Cuándo es tu examen? */}
                    <div>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Cuánto tiempo tienes hasta el examen?</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {['Menos de 3 meses', '3–6 meses', 'Más de 6 meses', 'No lo sé'].map(t => (
                          <button key={t} type="button" onClick={() => setRegisterProfile(p => ({ ...p, tiempoExamen: t }))}
                            style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                              background: registerProfile.tiempoExamen === t ? 'rgba(121,134,203,0.2)' : 'rgba(255,255,255,0.05)',
                              borderColor: registerProfile.tiempoExamen === t ? 'rgba(121,134,203,0.5)' : 'rgba(255,255,255,0.1)',
                              color: registerProfile.tiempoExamen === t ? '#9fa8da' : 'rgba(255,255,255,0.45)',
                            }}>{t}</button>
                        ))}
                      </div>
                    </div>

                    {/* ¿Cuántas horas estudias? */}
                    <div>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Cuántas horas estudias al día?</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {['Menos de 1h', '1–2 horas', '2–4 horas', 'Más de 4h'].map(h => (
                          <button key={h} type="button" onClick={() => setRegisterProfile(p => ({ ...p, horasEstudio: h }))}
                            style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                              background: registerProfile.horasEstudio === h ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.05)',
                              borderColor: registerProfile.horasEstudio === h ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)',
                              color: registerProfile.horasEstudio === h ? '#4ade80' : 'rgba(255,255,255,0.45)',
                            }}>{h}</button>
                        ))}
                      </div>
                    </div>

                    {/* Volver al paso 1 */}
                    <button type="button" onClick={() => { setRegisterStep(1); setAuthError(''); }}
                      style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '0.82rem', textAlign: 'left', padding: 0 }}>
                      ← Volver
                    </button>
                  </>
                )}

                <button type="submit" disabled={isAuthenticating} className="opo-btn-gold"
                  style={{ padding: '0.95rem', marginTop: '0.3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  {isAuthenticating
                    ? <Loader2 size={18} className="opo-spin" />
                    : isLoginView ? 'Entrar al Simulador'
                    : registerStep === 1 ? 'Continuar →'
                    : 'Crear mi cuenta'}
                </button>
              </form>

              {isLoginView && (
                <p style={{ textAlign: 'center', marginTop: '0.9rem' }}>
                  <button onClick={() => { setIsForgotPassword(true); setForgotMessage({ type: '', text: '' }); }}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem' }}>
                    ¿Olvidaste tu contraseña?
                  </button>
                </p>
              )}

              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginTop: '0.75rem' }}>
                {isLoginView ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
                <button onClick={() => { setIsLoginView(!isLoginView); setAuthError(''); setRegisterStep(1); setConfirmPassword(''); setRegisterProfile({ nombre: '', oposiciones: [], tiempoExamen: '', horasEstudio: '' }); }}
                  style={{ background: 'none', border: 'none', color: '#FFB300', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>
                  {isLoginView ? 'Regístrate' : 'Inicia sesión'}
                </button>
              </p>
            </div>
          </motion.div>
        </div>
        <OpoModal />
      </>
    );
  }

  // VISTA 0.5: PAYWALL
  if (currentView === 'selector') {
    // Búsqueda global: combina ambos bancos con etiqueta de origen
    const allQuestionsForSearch = [
      ...allQuestionsData.map(q => ({ ...q, _source: 'renfe' })),
      ...preguntasLogirail.map(q => ({ ...q, _source: 'logirail' })),
    ];
    const selectorSearchResults = searchQuery.trim().length >= 2
      ? allQuestionsForSearch.filter(q =>
          q.pregunta.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (q.bloque && q.bloque.toLowerCase().includes(searchQuery.toLowerCase()))
        ).slice(0, 30)
      : [];

    const sourceLabel = { renfe: '🚂 Renfe', logirail: '🚃 LogiRAIL' };
    const sourceColor = { renfe: '#7C3AED', logirail: '#0284c7' };

    return (
      <>
        <style>{globalStyles}</style>

    
<ConvocatoriaSelector
  user={user}
  onSelect={(id) => { setConvocatoria(id); setCurrentView('menu'); }}
  onGoToProfile={() => setCurrentView('profile')} nombre={userProfileData?.nombre}
  onLogout={handleLogout}
  isPremium={isPremium}
/>
        <ConvocatoriaSelector
          user={user}
          onSelect={(id) => { setConvocatoria(id); setCurrentView('menu'); }}
          onGoToProfile={() => setCurrentView('profile')} nombre={userProfileData?.nombre}
          onLogout={handleLogout}
          isPremium={isPremium}
        />
        <BottomNav />

        {/* ONBOARDING OVERLAY */}
        <AnimatePresence>
          {showOnboarding && (() => {
            const steps = [
              {
                emoji: '🎯',
                title: '¡Bienvenido a El Opositor!',
                body: 'Tu simulador de oposiciones. Practica con preguntas reales, repasa tus fallos y llega al examen preparado.',
                cta: 'Siguiente',
              },
              {
                emoji: '📚',
                title: 'Cómo funciona',
                body: 'Elige entre test aleatorio, por bloques temáticos, o repasa solo tus preguntas falladas y favoritas. El Simulacro Oficial replica las condiciones exactas del examen real.',
                cta: 'Siguiente',
              },
              {
                emoji: '🚀',
                title: '¡Todo listo!',
                body: 'Tu progreso se guarda automáticamente en la nube. Puedes acceder desde cualquier dispositivo con tu cuenta.',
                cta: 'Empezar a estudiar',
              },
            ];
            const step = steps[onboardingStep];
            return (
              <motion.div
                key="onboarding"
                style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(10,14,30,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backdropFilter: 'blur(8px)' }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              >
                <motion.div
                  key={onboardingStep}
                  style={{ background: '#18182a', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '24px', maxWidth: '400px', width: '100%', padding: '2.5rem 2rem', textAlign: 'center', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  {/* Step dots */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '2rem' }}>
                    {steps.map((_, i) => (
                      <div key={i} style={{ width: i === onboardingStep ? '20px' : '6px', height: '6px', borderRadius: '99px', background: i === onboardingStep ? '#FFB300' : 'rgba(255,255,255,0.15)', transition: 'all 0.3s' }} />
                    ))}
                  </div>
                  <div style={{ fontSize: '3.5rem', marginBottom: '1.25rem', lineHeight: 1 }}>{step.emoji}</div>
                  <h2 style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.3rem', color: 'white', margin: '0 0 0.75rem', lineHeight: 1.3 }}>{step.title}</h2>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', lineHeight: 1.65, margin: '0 0 2rem' }}>{step.body}</p>
                  <button
                    onClick={() => {
                      if (onboardingStep < steps.length - 1) {
                        setOnboardingStep(s => s + 1);
                      } else {
                        localStorage.setItem('opo_onboarding_done', '1');
                        setShowOnboarding(false);
                      }
                    }}
                    style={{ width: '100%', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1rem', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}
                  >
                    {step.cta}
                  </button>
                  {onboardingStep === 0 && (
                    <button onClick={() => { localStorage.setItem('opo_onboarding_done', '1'); setShowOnboarding(false); }}
                      style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)', fontSize: '0.8rem', cursor: 'pointer', marginTop: '0.75rem', fontFamily: "'Nunito', system-ui" }}>
                      Saltar
                    </button>
                  )}
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* BÚSQUEDA GLOBAL EN EL SELECTOR */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(10,14,30,0.96)', display: 'flex', flexDirection: 'column', padding: '1rem' }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Barra búsqueda */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
                  <div style={{ flex: 1, position: 'relative' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                    <input
                      autoFocus
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Buscar en todas las oposiciones…"
                      className="opo-input"
                      style={{ paddingLeft: '2.5rem', fontSize: '1rem' }}
                    />
                  </div>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                    style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px', padding: '0.75rem 1rem', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    Cerrar
                  </motion.button>
                </div>

                {/* Resultados */}
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {searchQuery.trim().length < 2 ? (
                    <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                      <p>Busca en las {allQuestionsForSearch.length} preguntas de todas las oposiciones</p>
                    </div>
                  ) : selectorSearchResults.length === 0 ? (
                    <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                      No se encontraron preguntas para "{searchQuery}"
                    </div>
                  ) : (
                    <>
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        {selectorSearchResults.length} resultado{selectorSearchResults.length !== 1 ? 's' : ''} · Toca una para ir a esa oposición
                      </p>
                      {selectorSearchResults.map((q, i) => (
                        <motion.div
                          key={q.id || i}
                          className="opo-card-white"
                          style={{ padding: '0.9rem 1rem', cursor: 'pointer' }}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          onClick={() => {
                            setConvocatoria(q._source);
                            setCurrentView('menu');
                            // Mantiene el buscador abierto con el query activo
                          }}
                        >
                          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.15rem 0.55rem', borderRadius: '99px', background: `${sourceColor[q._source]}22`, color: sourceColor[q._source], border: `1px solid ${sourceColor[q._source]}55` }}>
                              {sourceLabel[q._source]}
                            </span>
                            <span className="opo-badge opo-badge-blue" style={{ fontSize: '0.65rem' }}>{q.bloque}</span>
                          </div>
                          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>{q.pregunta}</p>
                          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', margin: '0.4rem 0 0', fontStyle: 'italic' }}>
                            ✓ {q.opciones?.[q.correcta]}
                          </p>
                        </motion.div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  if (currentView === 'paywall') {
    return (
      <>
      <Paywall user={user} onPaymentSuccess={handlePaymentSuccess} initialPlan={paywallDefaultPlan} onClose={() => {
          if (!localStorage.getItem('opo_onboarding_done')) {
            setShowOnboarding(true);
            setOnboardingStep(0);
          }
          setCurrentView('selector');
        }} />
        <OpoModal />
      </>
    );
  }

  // VISTA 1: MENÚ PRINCIPAL
  if (currentView === 'menu') {
    const totalTests = testHistory.length;
    const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((acc, curr) => acc + curr.percentage, 0) / totalTests) : 0;
    const passedTests = testHistory.filter(t => t.percentage >= 50).length;
    const availableForSelected = selectedBlock === 'Todos' ? allQuestions.length : allQuestions.filter(q => q.bloque === selectedBlock).length;

    // Countdown al examen
    const today = new Date();
    const daysLeft = Math.max(0, Math.ceil((RENFE_EXAM_DATE - today) / (1000 * 60 * 60 * 24)));

    // Nivel de preparación (basado en preguntas vistas y tasa de acierto)
    const uniqueQsSeen = new Set(testHistory.flatMap(t => t.questions || [])).size;
    const totalQ = allQuestions.length || 1;
    const seenPct = Math.min(100, Math.round((uniqueQsSeen / totalQ) * 100));
    const prepScore = Math.round((seenPct * 0.4) + (avgScore * 0.6));

    // Nombre del usuario
    const userName = userProfileData?.nombre || user?.email?.split('@')[0] || 'Opositor';

    // Mensaje motivador dinámico
    const lastStudy = localStorage.getItem('opo_last_study');
    const daysSinceStudy = lastStudy
      ? Math.floor((new Date() - new Date(lastStudy)) / (1000 * 60 * 60 * 24))
      : 99;
    const motivationalMsg = (() => {
      if (totalTests === 0) return { text: '¡Empieza hoy tu preparación! Cada pregunta cuenta. 💪', color: '#7986CB' };
      if (daysSinceStudy >= 3) return { text: `Llevas ${daysSinceStudy} días sin estudiar. ¡Hoy es el día! 🔥`, color: '#f87171' };
      if (daysSinceStudy >= 1) return { text: 'Ayer no estudiaste. ¡Mantén el ritmo para la OPE! ⚡', color: '#FFB300' };
      if (avgScore >= 70) return { text: '¡Excelente nivel! Sigue así y la plaza es tuya. 🏆', color: '#4ade80' };
      if (avgScore >= 50) return { text: `Aprobando con ${avgScore}%. ¡Sube ese porcentaje! 📈`, color: '#86efac' };
      return { text: `${avgScore}% de media. Repasa las falladas y mejorarás rápido. 📚`, color: '#fbbf24' };
    })();

    // Datos de gráfico semanal (últimos 7 días)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toDateString();
      const dayTests = testHistory.filter(t => new Date(t.date).toDateString() === dateStr);
      const dayAvg = dayTests.length > 0 ? Math.round(dayTests.reduce((s, t) => s + t.percentage, 0) / dayTests.length) : 0;
      return {
        day: d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''),
        count: dayTests.length,
        avg: dayAvg,
        isToday: dateStr === new Date().toDateString(),
      };
    });
    const maxCount = Math.max(1, ...last7Days.map(d => d.count));

    // Search results
    const searchResults = searchQuery.trim().length >= 2
      ? allQuestions.filter(q =>
          q.pregunta.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (q.bloque && q.bloque.toLowerCase().includes(searchQuery.toLowerCase()))
        ).slice(0, 30)
      : [];

    return (
      <>
        <motion.div
          className="opo-screen"
          style={{ display: 'flex', justifyContent: 'center', paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingBottom: '5.5rem' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <style>{globalStyles}</style>
          <div style={{ maxWidth: '720px', width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.75rem' }}>

            {/* HEADER con bienvenida y racha */}
            <div style={{
              background: 'rgba(26,35,126,0.5)', borderRadius: '16px',
              border: '1px solid rgba(121,134,203,0.15)',
              padding: '0.85rem 1rem',
            }}>
              {/* Fila superior: logo + salir */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <svg viewBox="0 0 48 48" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#1a237e"/>
                    <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
                    <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="12" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
                  </svg>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.9rem', color: 'white' }}>
                        ¡Hola, <span style={{ color: '#FFB300' }}>{userName}</span>!
                      </span>
                      {streak > 0 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.25)', borderRadius: '99px', padding: '0.12rem 0.45rem', fontSize: '0.68rem', fontWeight: 700, color: '#FFB300' }}>
                          🔥 {streak} {streak === 1 ? 'día' : 'días'}
                        </span>
                      )}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.65rem', letterSpacing: '0.03em', fontFamily: "'Nunito', system-ui" }}>
                      {convocatoria === 'logirail' ? '🚃 OPE LogiRAIL' : '🚂 OPE Renfe'}
                      {userProfileData?.tiempoExamen && (
                        <span style={{ marginLeft: '0.5rem', color: 'rgba(255,179,0,0.5)' }}>· {userProfileData.tiempoExamen} para el examen</span>
                      )}
                    </div>
                  </div>
                </div>
                <motion.button whileTap={{ scale: 0.93 }} onClick={handleLogout} title="Cerrar sesión"
                  style={{ background: 'rgba(255,179,0,0.08)', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '10px', padding: '0.45rem 0.75rem', color: '#FFB300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: "'Nunito', system-ui", fontSize: '0.78rem', fontWeight: 700 }}>
                  <LogOut size={13} /> Salir
                </motion.button>
              </div>

              {/* Countdown + barra preparación */}
              {convocatoria === 'renfe' && (
                <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '0.7rem 0.9rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '120px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                      <Clock size={12} color="#FFB300" />
                      <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Examen estimado</span>
                    </div>
                    <div style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.1rem', color: daysLeft < 30 ? '#f87171' : '#FFB300', lineHeight: 1 }}>
                      {daysLeft} <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>días</span>
                    </div>
                  </div>
                  <div style={{ flex: 2, minWidth: '160px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tu preparación</span>
                      <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.78rem', color: prepScore >= 70 ? '#86efac' : prepScore >= 40 ? '#FFB300' : '#f87171' }}>{prepScore}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                      <motion.div
                        style={{ height: '100%', borderRadius: '99px', background: prepScore >= 70 ? '#4ade80' : prepScore >= 40 ? '#FFB300' : '#f87171' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${prepScore}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* BÚSQUEDA — modal overlay */}
            <AnimatePresence>
              {showSearch && (
                <motion.div
                  style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(10,14,30,0.96)', display: 'flex', flexDirection: 'column', padding: '1rem' }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {/* Barra búsqueda */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
                      <div style={{ flex: 1, position: 'relative' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        <input
                          autoFocus
                          type="text"
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          placeholder="Buscar pregunta o tema…"
                          className="opo-input"
                          style={{ paddingLeft: '2.5rem', fontSize: '1rem' }}
                        />
                      </div>
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                        style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px', padding: '0.75rem 1rem', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                        Cerrar
                      </motion.button>
                    </div>

                    {/* Resultados */}
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {searchQuery.trim().length < 2 ? (
                        <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                          <p>Escribe al menos 2 caracteres para buscar</p>
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                          No se encontraron preguntas para "{searchQuery}"
                        </div>
                      ) : (
                        <>
                          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                            {searchResults.length} resultado{searchResults.length !== 1 ? 's' : ''}
                          </p>
                          {searchResults.map((q, i) => (
                            <motion.div
                              key={q.id || i}
                              className="opo-card-white"
                              style={{ padding: '0.9rem 1rem', cursor: 'default' }}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.03 }}
                            >
                              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                                <span className="opo-badge opo-badge-blue" style={{ fontSize: '0.65rem' }}>{q.bloque}</span>
                                {failedQuestions.includes(q.id) && <span className="opo-badge opo-badge-red" style={{ fontSize: '0.65rem' }}>Fallada</span>}
                                {favoriteQuestions.includes(q.id) && <span className="opo-badge" style={{ fontSize: '0.65rem', background: 'rgba(255,179,0,0.1)', color: '#FFB300', border: '1px solid rgba(255,179,0,0.2)' }}>⭐ Fav</span>}
                                {doubtQuestions.includes(q.id) && <span className="opo-badge" style={{ fontSize: '0.65rem', background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}>❓ Duda</span>}
                              </div>
                              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>{q.pregunta}</p>
                              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', margin: '0.4rem 0 0', fontStyle: 'italic' }}>
                                ✓ {q.opciones?.[q.correcta]}
                              </p>
                            </motion.div>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* STATS — cascada */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.4rem' }}>
              {[
                { label: 'Tests', value: totalTests, color: 'white' },
                { label: 'Nota media', value: `${avgScore}%`, color: '#FFB300' },
                { label: 'Aprobados', value: passedTests, color: '#86efac' },
                { label: 'Por repasar', value: failedQuestions.length, color: '#f87171' },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  className="opo-stat"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.3, ease: 'easeOut' }}
                >
                  <span className="opo-stat-label">{s.label}</span>
                  <span className="opo-stat-value" style={{ color: s.color }}>{s.value}</span>
                </motion.div>
              ))}
            </div>


            {/* GRÁFICO SEMANAL */}
            {totalTests > 0 && (
              <div className="opo-card-white" style={{ padding: '1rem 1.25rem' }}>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Actividad — últimos 7 días</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.35rem', height: '52px' }}>
                  {last7Days.map((d, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                      <motion.div
                        style={{ width: '100%', background: d.isToday ? '#FFB300' : d.count > 0 ? '#7986CB' : 'rgba(255,255,255,0.06)', borderRadius: '4px 4px 0 0', minHeight: '4px', position: 'relative' }}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(4, (d.count / maxCount) * 44)}px` }}
                        transition={{ duration: 0.5, delay: 0.1 + i * 0.06, ease: 'easeOut' }}
                        title={d.count > 0 ? `${d.count} test${d.count > 1 ? 's' : ''} · ${d.avg}%` : 'Sin actividad'}
                      />
                      <span style={{ fontSize: '0.6rem', color: d.isToday ? '#FFB300' : 'rgba(255,255,255,0.3)', fontWeight: d.isToday ? 700 : 400, textTransform: 'capitalize' }}>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SIMULACRO OFICIAL + PSICOTÉCNICO */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={startOfficialTest}
                disabled={convocatoria === 'logirail' ? allQuestions.length < 20 : allQuestions.length < 60}
                className={isPremium ? 'opo-btn-gold' : 'opo-btn-outline'}
                style={{ flex: 1, padding: '1.1rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '16px', fontSize: '1rem', ...(isPremium ? {} : { borderColor: 'rgba(255,179,0,0.3)', color: 'rgba(255,179,0,0.6)', background: 'rgba(255,179,0,0.06)' }) }}
              >
                <div style={{ textAlign: 'left' }}>
<<<<<<< HEAD
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
    <Award size={20} /> Simulacro Oficial
  </div>
  {!isPremium && (
    <span style={{ display: 'inline-block', marginTop: '0.2rem', background: 'rgba(255,179,0,0.15)', border: '1px solid rgba(255,179,0,0.3)', borderRadius: '99px', padding: '0.1rem 0.5rem', fontSize: '0.6rem', fontWeight: 700, color: '#FFB300', letterSpacing: '0.05em' }}>PREMIUM</span>
  )}
  <div style={{ fontSize: '0.78rem', color: isPremium ? 'rgba(26,18,0,0.55)' : 'rgba(255,179,0,0.45)', fontWeight: 600, marginTop: '0.2rem', fontFamily: "'Nunito', system-ui" }}>
    {convocatoria === 'logirail' ? '20 preg · 90 min · Sin penal.' : '60 preg · 90 min · Penal. -0.33'}
  </div>
</div>
                {isPremium ? <ArrowRight size={18} /> : <Lock size={16} />}
              </motion.button>
=======
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <Award size={20} /> Simulacro Oficial
                    {!isPremium && <span style={{ background: 'rgba(255,179,0,0.15)', border: '1px solid rgba(255,179,0,0.3)', borderRadius: '99px', padding: '0.1rem 0.5rem', fontSize: '0.65rem', fontWeight: 700, color: '#FFB300', letterSpacing: '0.05em' }}>PREMIUM</span>}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: isPremium ? 'rgba(26,18,0,0.55)' : 'rgba(255,179,0,0.45)', fontWeight: 600, marginTop: '0.2rem', fontFamily: "'Nunito', system-ui" }}>
                    {convocatoria === 'logirail' ? '20 preg · 90 min · Sin penal.' : '60 preg · 90 min · Penal. -0.33'}
                  </div>
                </div>
                {isPremium ? <ArrowRight size={18} /> : <Lock size={16} />}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={startPsicoTest}
                style={{ flex: 1, padding: '1.1rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '16px', fontSize: '1rem', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700 }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                    Test Psicotécnico
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(167,139,250,0.65)', fontWeight: 600, marginTop: '0.2rem', fontFamily: "'Nunito', system-ui" }}>
                    20 preg · 25 min · Sin penal.
                  </div>
                </div>
                <ArrowRight size={18} />
              </motion.button>
            </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={startPsicoTest}
                style={{ flex: 1, padding: '1.1rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '16px', fontSize: '1rem', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700 }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                    Test Psicotécnico
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(167,139,250,0.65)', fontWeight: 600, marginTop: '0.2rem', fontFamily: "'Nunito', system-ui" }}>
                    20 preg · 25 min · Sin penal.
                  </div>
                </div>
                <ArrowRight size={18} />
              </motion.button>
            </div>

        
{/* PRACTICA DIARIA */}
{/* Filtrar por tema */}
<div className="opo-card-white" style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
  <Filter size={15} color="#7986CB" style={{ flexShrink: 0 }} />
  <select value={selectedBlock} onChange={e => setSelectedBlock(e.target.value)}
    className="opo-input" style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}>
    {availableBlocks.map(block => (
      <option key={block} value={block}>
        {block === 'Todos' ? 'Todos los temas' : block}
      </option>
    ))}
  </select>
</div>

{/* Test Estudio — ancho completo */}
<motion.button
  whileTap={{ scale: 0.97 }}
  onClick={startNewTest}
  disabled={availableForSelected === 0}
  className="opo-btn-primary"
  style={{ width: '100%', padding: '1.1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '16px', fontSize: '1rem' }}
>
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
    <BookOpen size={20} />
    <div style={{ textAlign: 'left' }}>
      <div style={{ fontWeight: 800 }}>Test Estudio</div>
      <div style={{ fontSize: '0.75rem', opacity: 0.65, fontFamily: "'Nunito', system-ui", fontWeight: 600, marginTop: '0.1rem' }}>
        {Math.min(availableForSelected, TEST_LENGTH)} preguntas · Sin penalización
      </div>
    </div>
  </div>
  <ArrowRight size={18} />
</motion.button>

{/* Falladas · Favoritas · Dudosas — grid 3 col */}
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
  {[
    { onClick: startFailedTest, disabled: failedQuestions.length === 0, icon: <Target size={16} />, label: 'Falladas', sub: `${failedQuestions.length}`, color: failedQuestions.length > 0 ? '#f87171' : 'rgba(255,255,255,0.25)', bg: failedQuestions.length > 0 ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.03)', border: failedQuestions.length > 0 ? '1px solid rgba(248,113,113,0.25)' : '1px solid rgba(255,255,255,0.08)' },
    { onClick: startFavoritesTest, disabled: favoriteQuestions.length === 0, icon: <Star size={16} />, label: 'Favoritas', sub: `${favoriteQuestions.length}`, color: favoriteQuestions.length > 0 ? '#FFB300' : 'rgba(255,255,255,0.25)', bg: favoriteQuestions.length > 0 ? 'rgba(255,179,0,0.08)' : 'rgba(255,255,255,0.03)', border: favoriteQuestions.length > 0 ? '1px solid rgba(255,179,0,0.25)' : '1px solid rgba(255,255,255,0.08)' },
    { onClick: startDoubtTest, disabled: doubtQuestions.length === 0, icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, label: 'Dudosas', sub: `${doubtQuestions.length}`, color: doubtQuestions.length > 0 ? '#fbbf24' : 'rgba(255,255,255,0.25)', bg: doubtQuestions.length > 0 ? 'rgba(251,191,36,0.08)' : 'rgba(255,255,255,0.03)', border: doubtQuestions.length > 0 ? '1px solid rgba(251,191,36,0.25)' : '1px solid rgba(255,255,255,0.08)' },
  ].map((btn, i) => (
    <motion.button key={i} whileTap={{ scale: 0.93 }} onClick={btn.onClick} disabled={btn.disabled}
      style={{ background: btn.bg, border: btn.border, borderRadius: '14px', padding: '0.85rem 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', cursor: btn.disabled ? 'not-allowed' : 'pointer', opacity: btn.disabled ? 0.5 : 1 }}>
      <span style={{ color: btn.color }}>{btn.icon}</span>
      <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', color: btn.color, lineHeight: 1 }}>{btn.sub}</span>
      <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600, fontFamily: "'Nunito', system-ui" }}>{btn.label}</span>
    </motion.button>
  ))}
</div>
          

            {/* ACCIONES EXTRA */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentView('resources')}
              className="opo-btn-outline"
              style={{ width: '100%', padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '14px', fontSize: '0.9rem' }}
            >
              <BookMarked size={17} /> Recursos y Temario
            </motion.button>
            {pwaInstallEvent && (
              <motion.button whileTap={{ scale: 0.97 }}
                onClick={async () => { pwaInstallEvent.prompt(); const { outcome } = await pwaInstallEvent.userChoice; if (outcome === 'accepted') setPwaInstallEvent(null); }}
                style={{ width: '100%', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '14px', fontSize: '0.85rem', background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Instalar App en tu móvil
              </motion.button>
            )}
          </div>
        </motion.div>
        <BottomNav />
        <OpoModal />
        {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
      </>
    );
  }

  // VISTA: RECURSOS
  if (currentView === 'resources') {
    return (
      <>
        <motion.div
          className="opo-screen"
          style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.5rem', paddingBottom: '6rem' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <style>{globalStyles}</style>
          <div style={{ maxWidth: '680px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookMarked size={22} color="#FFB300" /> Recursos y Temario
              </h2>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setCurrentView('menu')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
                <HomeIcon size={15} /> Volver
              </motion.button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { href: 'https://core.opentext.eu/pdfjs/web/viewer.html?shortLink=2a64b3189a8560b5be9f180fa05af5e8adfeb673041b62fb', icon: <FileText size={22} color="#f87171" />, bg: 'rgba(248,113,113,0.12)', title: 'Temario Completo OPE 2026 (PDF)', desc: 'Documento oficial con todos los bloques y normativa.' },
                { href: 'https://empleo.renfe.com/COM/go/Comercio/8736102/', icon: <Train size={22} color="#7986CB" />, bg: 'rgba(121,134,203,0.12)', title: 'Portal Oficial Empleo Renfe', desc: 'Bases de la convocatoria, plazos y requisitos.' },
                { href: 'https://www.boe.es/', icon: <Globe size={22} color="#FFB300" />, bg: 'rgba(255,179,0,0.1)', title: 'BOE — Boletín Oficial del Estado', desc: 'Consulta normativa oficial y convocatorias publicadas.' },
                { href: 'https://blog.comoserferroviario.es/2026/02/19/oep-renfe-2026-operador-comercial-convocatoria.html', icon: <Globe size={22} color="#86efac" />, bg: 'rgba(134,239,172,0.1)', title: 'Blog: Cómo ser Ferroviario', desc: 'Análisis detallado de la convocatoria 2026.' },
              ].map((r, i) => (
                <motion.a
                  key={i}
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opo-resource-link"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.09, duration: 0.28, ease: 'easeOut' }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="opo-resource-icon" style={{ background: r.bg }}>{r.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem', fontFamily: "'Sora', system-ui" }}>{r.title}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>{r.desc}</div>
                  </div>
                  <ExternalLink size={16} color="rgba(255,255,255,0.25)" />
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
        <BottomNav />
        <OpoModal />
        {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
      </>
    );
  }

  // VISTA: PERFIL
  if (currentView === 'profile') {
    const blockStats = calculateBlockStats();
    const totalTests = testHistory.length;
    const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((s, t) => s + t.percentage, 0) / totalTests) : 0;
    const passedTests = testHistory.filter(t => t.percentage >= 50).length;
    const joinDate = userProfileData?.createdAt
      ? new Date(userProfileData.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
      : null;
    if (!userProfileData) fetchUserProfileData();

    const Section = ({ icon, title, children }) => (
      <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
        <h3 className="opo-title" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {icon} {title}
        </h3>
        {children}
      </div>
    );

    const Row = ({ label, value, valueColor = 'white' }) => (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid rgba(121,134,203,0.08)' }}>
        <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>{label}</span>
        <span style={{ color: valueColor, fontWeight: 700, fontSize: '0.88rem', fontFamily: "\'Sora\', system-ui" }}>{value}</span>
      </div>
    );

    return (
      <>
        <motion.div className="opo-screen" style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.5rem', paddingBottom: '6rem' }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
          <style>{globalStyles}</style>
          <div style={{ maxWidth: '680px', width: '100%' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserCircle size={22} color="#FFB300" /> Mi Perfil
              </h2>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setCurrentView('menu')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
                <HomeIcon size={15} /> Volver
              </motion.button>
            </div>

            {/* Avatar + email */}
            <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #283593, #1a237e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '2px solid rgba(255,179,0,0.4)' }}>
                <span style={{ fontFamily: "\'Sora\', system-ui", fontWeight: 800, fontSize: '1.2rem', color: '#FFB300' }}>
                  {(userProfileData?.nombre?.[0] || user?.email?.[0])?.toUpperCase()}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {userProfileData?.nombre && <div style={{ color: 'white', fontWeight: 700, fontFamily: "\'Sora\', system-ui", fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfileData.nombre}</div>}
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                  {isPremium ? <span className="opo-badge opo-badge-gold">✦ Premium</span> : <span className="opo-badge" style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>Acceso limitado</span>}
                  {joinDate && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', display: 'flex', alignItems: 'center' }}>Desde {joinDate}</span>}
                </div>
              </div>
            </div>

            {/* Suscripción */}
            <Section icon={<CreditCard size={15} color="#FFB300" />} title="Suscripción y Acceso">
              {isPremium ? (
                <>
                  <div style={{ background: 'linear-gradient(135deg, rgba(255,179,0,0.1), rgba(255,179,0,0.04))', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ color: '#FFB300', fontFamily: "\'Sora\', system-ui", fontWeight: 800, fontSize: '0.95rem' }}>Plan Premium</div>
                      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: '0.2rem' }}>Acceso completo · Plan Anual</div>
                    </div>
                    <span style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)', color: '#4ade80', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: '99px', whiteSpace: 'nowrap' }}>● Activo</span>
                  </div>
                  <Row label="Plan" value="Premium — Plan Anual" valueColor="#FFB300" />
                  <Row label="Estado" value="Activo" valueColor="#4ade80" />
                  {joinDate && <Row label="Fecha de acceso" value={joinDate} />}
                  <Row 
                    label="Próxima renovación" 
                    value={
                      userProfileData?.createdAt 
                        ? new Date(new Date(userProfileData.createdAt).setFullYear(new Date(userProfileData.createdAt).getFullYear() + 1)).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
                        : 'Consultar en Google Play'
                    } 
                    valueColor="white" 
                  />
                  <p style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.75rem', lineHeight: 1.6, marginTop: '1rem', marginBottom: 0 }}>
                    Tu suscripción se renovará automáticamente al finalizar el periodo anual. Puedes gestionarla desde los ajustes de Google Play. Para cualquier incidencia escríbenos a <span style={{ color: '#FFB300' }}>perezperezleocadio@gmail.com</span>
                  </p>
                </>
              ) : (
                <>
                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ color: 'rgba(255,255,255,0.55)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.75rem' }}>Con acceso limitado puedes:</div>
                    {['Tests de práctica por bloques', 'Repaso de preguntas falladas', 'Flashcards y favoritas'].map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <Check size={13} color="#4ade80" />
                        <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>{f}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
                      <div style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.4rem' }}>Solo con Premium:</div>
                      {['Simulacro Examen Oficial cronometrado', 'Estadísticas avanzadas de rendimiento', 'Actualizaciones del banco de preguntas'].map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                          <Lock size={13} color="rgba(255,179,0,0.4)" />
                          <span style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.82rem' }}>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                    {/* Caja Mensual */}
                    <div 
                      onClick={() => setPaywallDefaultPlan('mensual')} 
                      style={{ 
                        flex: 1, 
                        background: paywallDefaultPlan === 'mensual' ? 'rgba(255,179,0,0.1)' : 'rgba(255,255,255,0.03)', 
                        border: paywallDefaultPlan === 'mensual' ? '2px solid #FFB300' : '1.5px solid rgba(255,255,255,0.1)', 
                        borderRadius: '16px', padding: '1rem', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' 
                      }}
                    >
                      <div style={{ color: paywallDefaultPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Mensual</div>
                      <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
                      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Mensual</div>
                    </div>
                    {/* Caja Anual */}
                    <div 
                      onClick={() => setPaywallDefaultPlan('anual')} 
                      style={{ 
                        flex: 1, 
                        background: paywallDefaultPlan === 'anual' ? 'rgba(255,179,0,0.1)' : 'rgba(255,255,255,0.03)', 
                        border: paywallDefaultPlan === 'anual' ? '2px solid #FFB300' : '1.5px solid rgba(255,255,255,0.1)', 
                        borderRadius: '16px', padding: '1rem', cursor: 'pointer', textAlign: 'center', position: 'relative' 
                      }}
                    >
                      {paywallDefaultPlan === 'anual' && <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>}
                      <div style={{ color: paywallDefaultPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Anual</div>
                      <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
                      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Anual</div>
                    </div>
                  </div>
                  {/* BOTÓN DINÁMICO */}
                  <button onClick={() => setCurrentView('paywall')}
                    style={{ width: '100%', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1.1rem', fontFamily: "\'Sora\', system-ui", fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
                    <Smartphone size={18} /> {paywallDefaultPlan === 'mensual' ? 'Suscribirme por 2,99€ / mes' : 'Suscribirme por 14,99€ / año'}
                  </button>
                  <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', marginTop: '0.75rem', marginBottom: 0 }}>Pago seguro gestionado por Google Play</p>
                </>
              )}
            </Section>

            {/* Estadísticas */}
            <Section icon={<BarChart3 size={15} color="#7986CB" />} title="Mis Estadísticas">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.65rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Tests realizados', value: totalTests, color: 'white' },
                  { label: 'Nota media', value: `${avgScore}%`, color: avgScore >= 50 ? '#86efac' : '#f87171' },
                  { label: 'Tests aprobados', value: passedTests, color: '#86efac' },
                  { label: 'Por repasar', value: failedQuestions.length, color: failedQuestions.length > 0 ? '#f87171' : '#86efac' },
                  { label: 'Favoritas', value: favoriteQuestions.length, color: '#FFB300' },
                  { label: 'Tasa aprobado', value: totalTests > 0 ? `${Math.round((passedTests/totalTests)*100)}%` : '—', color: '#7986CB' },
                ].map((s, i) => (
                  <motion.div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(121,134,203,0.12)', borderRadius: '12px', padding: '0.85rem 1rem' }}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.25 }}>
                    <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.72rem', marginBottom: '0.3rem' }}>{s.label}</div>
                    <div style={{ color: s.color, fontFamily: "\'Sora\', system-ui", fontWeight: 800, fontSize: '1.3rem', lineHeight: 1 }}>{s.value}</div>
                  </motion.div>
                ))}
              </div>
              {blockStats.length > 0 && (
                <>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Rendimiento por bloque</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {blockStats.map((stat, idx) => (
                      <div key={idx}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                          <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>{stat.name}</span>
                          <span style={{ color: stat.percentage >= 50 ? '#86efac' : '#f87171', fontSize: '0.8rem', fontWeight: 700, fontFamily: "\'Sora\', system-ui" }}>{stat.percentage}%</span>
                        </div>
                        <div className="opo-progress-bar">
                          <div className="opo-progress-fill" style={{ width: `${stat.percentage}%`, background: stat.percentage >= 50 ? '#4ade80' : '#f87171' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {blockStats.length === 0 && (
                <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0', margin: 0 }}>
                  Completa tests para ver tu rendimiento por bloque
                </p>
              )}
            </Section>

            {/* Recordatorios */}
            <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
              <h3 className="opo-title" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7986CB" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                Recordatorios de estudio
              </h3>
              {notifPermission === 'granted' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '12px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
                  <div>
                    <div style={{ color: '#86efac', fontWeight: 700, fontSize: '0.85rem' }}>Notificaciones activas</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>Recibirás recordatorios para mantener tu racha</div>
                  </div>
                </div>
              ) : notifPermission === 'denied' ? (
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', lineHeight: 1.5 }}>
                  Notificaciones bloqueadas en tu navegador. Actívalas en los ajustes del sitio.
                </div>
              ) : (
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', lineHeight: 1.5, margin: '0 0 0.75rem' }}>
                    Activa las notificaciones y te avisaremos cuando lleves más de 2 días sin estudiar para que no pierdas tu racha.
                  </p>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={requestNotifications}
                    style={{ width: '100%', padding: '0.75rem', background: 'rgba(121,134,203,0.12)', border: '1px solid rgba(121,134,203,0.3)', borderRadius: '12px', color: '#7986CB', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    Activar recordatorios
                  </motion.button>
                </div>
              )}
            </div>

            {/* Seguridad */}
            <Section icon={<KeyRound size={15} color="#7986CB" />} title="Seguridad">
              {passwordMessage.text && (
                <div style={{ background: passwordMessage.type === 'error' ? 'rgba(226,75,74,0.12)' : 'rgba(74,222,128,0.1)', border: `1px solid ${passwordMessage.type === 'error' ? 'rgba(226,75,74,0.3)' : 'rgba(74,222,128,0.25)'}`, borderRadius: '10px', padding: '0.75rem', color: passwordMessage.type === 'error' ? '#f87171' : '#86efac', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {passwordMessage.text}
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                  <Lock size={15} color="rgba(255,255,255,0.25)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                    className="opo-input" style={{ paddingLeft: '2.4rem' }} placeholder="Nueva contraseña (mín. 6)" minLength={6} />
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleUpdatePassword} disabled={isUpdatingPassword || newPassword.length < 6} className="opo-btn-primary"
                  style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', borderRadius: '12px' }}>
                  {isUpdatingPassword ? <Loader2 size={16} className="opo-spin" /> : 'Actualizar'}
                </motion.button>
              </div>
            </Section>

            {/* SOPORTE */}
            <Section icon={<Mail size={15} color="#7986CB" />} title="Soporte y Ayuda">
              <a href="mailto:perezperezleocadio@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,179,0,0.06)', border: '1px solid rgba(255,179,0,0.15)', borderRadius: '12px', padding: '0.85rem 1rem', textDecoration: 'none', marginBottom: '0.75rem' }}>
                <Mail size={18} color="#FFB300" />
                <div>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>Contactar soporte</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>perezperezleocadio@gmail.com · respuesta en 48h</div>
                </div>
              </a>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[['Aviso Legal','aviso'],['Privacidad','privacidad'],['Términos','terminos']].map(([label, view]) => (
                  <button key={view} onClick={() => setCurrentView(view)}
                    style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.5rem 0.25rem', color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: "\'Nunito\', system-ui" }}>
                    {label}
                  </button>
                ))}
              </div>
            </Section>

            {/* Zona de peligro */}
            <div style={{ border: '1px solid rgba(248,113,113,0.2)', borderRadius: '16px', padding: '1.5rem', background: 'rgba(248,113,113,0.03)', marginBottom: '1rem' }}>
              <h3 className="opo-title" style={{ color: '#f87171', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                ⚠️ Zona de peligro
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(121,134,203,0.1)' }}>
                  <div>
                    <div style={{ color: 'white', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>Resetear estadísticas</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>Borra todo el historial, fallos y favoritas</div>
                  </div>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={resetStatistics} disabled={isResetting} className="opo-btn-outline"
                    style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', borderRadius: '10px', borderColor: 'rgba(248,113,113,0.35)', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                    <Trash2 size={14} /> {isResetting ? 'Borrando...' : 'Resetear'}
                  </motion.button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem', background: 'rgba(248,113,113,0.05)', borderRadius: '12px', border: '1px solid rgba(248,113,113,0.15)' }}>
                  <div>
                    <div style={{ color: '#f87171', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>Eliminar cuenta</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>Borra tu cuenta y todos tus datos permanentemente</div>
                  </div>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={deleteAccount}
                    style={{ background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.4)', color: '#f87171', borderRadius: '10px', padding: '0.6rem 1rem', fontSize: '0.82rem', cursor: 'pointer', fontFamily: "\'Nunito\', system-ui", fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                    <Trash2 size={14} /> Eliminar cuenta
                  </motion.button>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
        <BottomNav />
        <OpoModal />
        {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
      </>
    );
  }

  // VISTA: HISTORIAL
  if (currentView === 'history') {
    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.5rem', paddingBottom: '6rem' }}>
          <style>{globalStyles}</style>
          <div style={{ maxWidth: '680px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={22} color="#FFB300" /> Historial
                <Cloud size={16} color="#7986CB" style={{ marginLeft: '0.3rem' }} />
              </h2>
              <button onClick={() => setCurrentView('menu')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
                <HomeIcon size={15} /> Volver
              </button>
            </div>

            {testHistory.length > 0 && (() => {
              const h7 = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(); d.setDate(d.getDate() - (6 - i));
                const ds = d.toDateString();
                const dt = testHistory.filter(t => new Date(t.date).toDateString() === ds);
                return { day: d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.',''), count: dt.length, avg: dt.length > 0 ? Math.round(dt.reduce((s,t)=>s+t.percentage,0)/dt.length) : 0, isToday: ds === new Date().toDateString() };
              });
              const mx = Math.max(1, ...h7.map(d=>d.count));
              return (
                <div className="opo-card-white" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Actividad — 7 días</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem' }}>{testHistory.length} test{testHistory.length !== 1 ? 's' : ''} en total</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.35rem', height: '60px' }}>
                    {h7.map((d, i) => (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                        {d.count > 0 && <span style={{ fontSize: '0.58rem', color: d.isToday ? '#FFB300' : '#7986CB', fontWeight: 700 }}>{d.avg}%</span>}
                        <motion.div
                          style={{ width: '100%', background: d.isToday ? '#FFB300' : d.count > 0 ? '#7986CB' : 'rgba(255,255,255,0.05)', borderRadius: '4px 4px 0 0', minHeight: '4px' }}
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(4, (d.count/mx)*44)}px` }}
                          transition={{ duration: 0.5, delay: i * 0.06, ease: 'easeOut' }}
                          title={d.count > 0 ? `${d.count} test${d.count>1?'s':''} · ${d.avg}%` : 'Sin actividad'}
                        />
                        <span style={{ fontSize: '0.6rem', color: d.isToday ? '#FFB300' : 'rgba(255,255,255,0.3)', fontWeight: d.isToday ? 700 : 400, textTransform: 'capitalize' }}>{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {testHistory.length === 0 ? (
              <div className="opo-card" style={{ padding: '3rem', textAlign: 'center' }}>
                <BarChart3 size={48} color="rgba(121,134,203,0.3)" style={{ marginBottom: '1rem' }} />
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.95rem' }}>Aún no hay resultados. ¡Completa tu primer test!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
                {testHistory.map((record, idx) => (
                  <motion.div
                    key={record.id}
                    className="opo-card-white"
                    style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.28, ease: 'easeOut' }}
                  >
                    <div>
                      <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.82rem', marginBottom: '0.4rem', fontFamily: "'Nunito', system-ui" }}>{formatDate(record.date)}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                        <span className={`opo-badge ${record.type === 'Simulacro Oficial' ? 'opo-badge-gold' : record.type === 'Repaso Falladas' ? 'opo-badge-red' : record.type === 'Test Favoritas' ? 'opo-badge-blue' : record.type === 'Test Psicotécnico' ? '' : 'opo-badge-blue'}`}
                          style={record.type === 'Test Psicotécnico' ? { background: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' } : {}}>
                          {record.type || 'Test Aleatorio'}
                        </span>
                        {record.timeSpent !== undefined && (
                          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={11} /> {formatTime(record.timeSpent)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontFamily: "'Nunito', system-ui" }}>Aciertos</div>
                        <div className="opo-title" style={{ color: '#7986CB', fontWeight: 800, fontSize: '1.1rem' }}>
                          {record.score} <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.8rem', fontWeight: 400 }}>/ {record.total}</span>
                        </div>
                      </div>
                      <div style={{ background: record.percentage >= 50 ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)', border: `1px solid ${record.percentage >= 50 ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}`, borderRadius: '10px', padding: '0.4rem 0.8rem', textAlign: 'center', minWidth: '70px' }}>
                        <span className="opo-title" style={{ color: record.percentage >= 50 ? '#86efac' : '#f87171', fontWeight: 800, fontSize: '1rem' }}>{record.percentage}%</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
        <BottomNav />
        <OpoModal />
      </>
    );
  }

  // VISTA: FLASHCARD (se activa cuando currentView==='test' && isFlashcardMode)
  if (currentView === 'test' && isFlashcardMode) {
    const currentQ = currentQuestions[currentQuestionIndex];
    const total = currentQuestions.length;
    const pct = Math.round((currentQuestionIndex / total) * 100);

    const handleFC = (knew) => {
      const newScore = { ...flashcardScore, [knew ? 'knew' : 'didntKnow']: flashcardScore[knew ? 'knew' : 'didntKnow'] + 1 };
      setFlashcardScore(newScore);
      if (currentQuestionIndex < total - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setFlashcardRevealed(false);
      } else {
        setIsFlashcardMode(false);
        const totalKnew = newScore.knew;
        setTestResult({ correct: totalKnew, incorrect: total - totalKnew, blank: 0, rawScore: totalKnew, percentage: Math.round((totalKnew / total) * 100) });
        setCurrentView('results');
      }
    };

    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '2rem' }}>
          <style>{globalStyles}</style>
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="opo-logo" style={{ gap: '0.4rem' }}>
                <svg viewBox="0 0 48 48" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/><path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/><text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="12" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text></svg>
                <span className="opo-logo-text" style={{ fontSize: '0.9rem' }}>Flashcards</span>
              </div>
              <span className="opo-badge" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)', fontSize: '0.7rem' }}>✓ {flashcardScore.knew}</span>
              <span className="opo-badge" style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)', fontSize: '0.7rem' }}>✗ {flashcardScore.didntKnow}</span>
            </div>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setIsFlashcardMode(false); setCurrentView('menu'); }}
              style={{ background: 'rgba(255,179,0,0.12)', border: '1.5px solid rgba(255,179,0,0.4)', color: '#FFB300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontFamily: "'Sora', system-ui", fontWeight: 700, padding: '0.45rem 0.85rem', borderRadius: '10px' }}>
              <XCircle size={15} /> Salir
            </motion.button>
          </div>

          <div style={{ width: '100%', maxWidth: '760px', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span className="opo-badge opo-badge-blue">{currentQ.bloque}</span>
              <span style={{ color: '#FFB300', fontWeight: 800, fontFamily: "'Sora', system-ui", fontSize: '0.85rem' }}>{currentQuestionIndex + 1}<span style={{ color: 'rgba(255,179,0,0.4)', fontWeight: 600 }}> / {total}</span></span>
            </div>
            <div className="opo-progress-bar"><div className="opo-progress-fill" style={{ width: `${pct}%`, background: '#a78bfa' }} /></div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={currentQuestionIndex + '-' + flashcardRevealed} style={{ width: '100%', maxWidth: '760px' }}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.18 }}>

              <div className="opo-card" style={{ padding: '1.75rem', marginBottom: '0.75rem', border: '1px solid rgba(139,92,246,0.25)', background: 'rgba(139,92,246,0.05)' }}>
                <div style={{ color: 'rgba(167,139,250,0.6)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Pregunta</div>
                <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.55, margin: 0 }}>{currentQ.pregunta}</h2>
              </div>

              {!flashcardRevealed ? (
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => setFlashcardRevealed(true)}
                  style={{ width: '100%', padding: '1rem', background: 'rgba(139,92,246,0.08)', border: '1.5px dashed rgba(139,92,246,0.3)', borderRadius: '14px', color: '#a78bfa', cursor: 'pointer', fontSize: '0.95rem', fontFamily: "'Nunito', system-ui", fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  Ver respuesta correcta
                </motion.button>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.15 }}>
                  <div style={{ background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '14px', padding: '1.25rem', marginBottom: '0.75rem' }}>
                    <div style={{ color: '#86efac', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckCircle2 size={12} /> Respuesta correcta</div>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', margin: 0, fontWeight: 600, lineHeight: 1.5 }}>{currentQ.opciones[currentQ.correcta]}</p>
                    {currentQ.explicacion && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', margin: '0.5rem 0 0', lineHeight: 1.5 }}>{currentQ.explicacion}</p>}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleFC(false)}
                      style={{ padding: '0.9rem', background: 'rgba(248,113,113,0.1)', border: '1.5px solid rgba(248,113,113,0.3)', borderRadius: '14px', color: '#f87171', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                      <XCircle size={16} /> No lo sabía
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleFC(true)}
                      style={{ padding: '0.9rem', background: 'rgba(74,222,128,0.1)', border: '1.5px solid rgba(74,222,128,0.3)', borderRadius: '14px', color: '#4ade80', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                      <CheckCircle2 size={16} /> ¡Lo sabía!
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <OpoModal />
      </>
    );
  }

  // VISTA: RESULTADOS
  if (currentView === 'results') {
    const actualTestLength = currentQuestions.length;
    const passed = testResult.percentage >= 50;
    const durationUsed = (isOfficialMode ? 90 * 60 : 45 * 60) - timeLeft;

    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: '1rem', paddingRight: '1rem', paddingBottom: '6rem' }}>
          <style>{globalStyles}</style>
          <motion.div
            className="opo-card"
            style={{ maxWidth: '460px', width: '100%', overflow: 'hidden' }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div style={{ background: passed ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', borderBottom: `1px solid ${passed ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`, padding: '2.5rem 2rem', textAlign: 'center' }}>
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 18 }}
              >
                <Award size={64} color={passed ? '#4ade80' : '#f87171'} style={{ marginBottom: '1rem' }} />
              </motion.div>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem' }}>
                {isOfficialMode ? 'Simulacro Finalizado' : 'Test Finalizado'}
              </h2>
              <p style={{ color: passed ? '#86efac' : '#f87171', fontWeight: 700, fontSize: '1rem', margin: 0 }}>
                {passed ? '¡Prueba Superada!' : 'Prueba No Superada'}
              </p>
            </div>
            <div style={{ padding: '2rem' }}>
              {isOfficialMode && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.6rem', marginBottom: '1.5rem' }}>
                  {[
                    { label: 'Aciertos', value: testResult.correct, color: '#86efac', bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.2)' },
                    { label: 'Fallos', value: testResult.incorrect, color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
                    { label: 'Blancos', value: testResult.blank, color: 'rgba(255,255,255,0.5)', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)' },
                  ].map((s, i) => (
                    <motion.div
                      key={i}
                      style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '12px', padding: '0.75rem', textAlign: 'center' }}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.25 }}
                    >
                      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                      <div className="opo-title" style={{ color: s.color, fontSize: '1.6rem', fontWeight: 800 }}>{s.value}</div>
                    </motion.div>
                  ))}
                </div>
              )}

              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <motion.div
                  className="opo-title"
                  style={{ color: '#FFB300', fontSize: '4rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 14 }}
                >
                  {testResult.percentage}<span style={{ fontSize: '2rem', color: 'rgba(255,179,0,0.5)' }}>%</span>
                </motion.div>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  {isOfficialMode ? `Puntuación: ${testResult.rawScore.toFixed(2)} / ${actualTestLength}` : `Aciertos: ${testResult.correct} / ${actualTestLength}`}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                  <Clock size={13} /> Tiempo: {formatTime(durationUsed)}
                </div>
              </div>

              {/* Desglose por bloque */}
              {(() => {
                const bd = {};
                currentQuestions.forEach((q, idx) => {
                  if (!bd[q.bloque]) bd[q.bloque] = { total: 0, correct: 0 };
                  bd[q.bloque].total++;
                  if (userAnswers[idx] === q.correcta) bd[q.bloque].correct++;
                });
                const blocks = Object.entries(bd).map(([n, s]) => ({ n, pct: Math.round((s.correct/s.total)*100), ...s })).sort((a,b) => a.pct - b.pct);
                if (blocks.length < 2) return null;
                const worst = blocks[0];
                return (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Por bloque</div>
                    {blocks.map((b, i) => (
                      <motion.div key={b.n} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.15rem' }}>
                          <span style={{ color: 'rgba(255,255,255,0.5)', maxWidth: '78%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.n}</span>
                          <span style={{ color: b.pct >= 50 ? '#86efac' : '#f87171', fontWeight: 700, fontFamily: "'Sora', system-ui" }}>{b.pct}%</span>
                        </div>
                        <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.45rem' }}>
                          <motion.div style={{ height: '100%', borderRadius: '99px', background: b.pct >= 50 ? '#4ade80' : '#f87171' }} initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ duration: 0.6, delay: 0.5 + i * 0.06 }} />
                        </div>
                      </motion.div>
                    ))}
                    {worst.pct < 50 && <div style={{ background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: '10px', padding: '0.55rem 0.75rem', fontSize: '0.73rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.4 }}>💡 Más flojo: <strong style={{ color: '#fca5a5' }}>{worst.n}</strong> ({worst.pct}%). ¡Repásalo!</div>}
                  </div>
                );
              })()}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('review'); }}
                  className="opo-btn-outline" style={{ padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                  <ClipboardList size={17} /> Revisar Respuestas
                </motion.button>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={isOfficialMode ? startOfficialTest : (testTypeInfo === 'failed' ? startFailedTest : (testTypeInfo === 'favorites' ? startFavoritesTest : testTypeInfo === 'doubts' ? startDoubtTest : testTypeInfo === 'psico' ? startPsicoTest : startNewTest))}
                    className="opo-btn-primary" style={{ flex: 1, padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                    <RotateCcw size={16} /> Repetir
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCurrentView('menu')} className="opo-btn-outline"
                    style={{ flex: 1, padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                    <HomeIcon size={16} /> Panel
                  </motion.button>
                </div>
                <motion.button whileTap={{ scale: 0.97 }} onClick={shareResult}
                  style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.85rem', fontFamily: "'Nunito', system-ui", fontWeight: 700 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  Compartir resultado
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
        <BottomNav />
        <OpoModal />
      </>
    );
  }

  // VISTA: REVISIÓN
  if (currentView === 'review') {
    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '1.25rem', paddingBottom: '6rem' }}>
          <style>{globalStyles}</style>
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem', 
            position: 'sticky', 
            top: `calc(${topOffset} + env(safe-area-inset-top, 0px) + 0.75rem)`, 
            zIndex: 10, background: '#0f1429', padding: '0.5rem 0' }}>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardList size={20} color="#FFB300" /> Revisión del Examen
            </h2>
            <button onClick={() => setCurrentView('results')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
              Volver a Nota
            </button>
          </div>

          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentQuestions.map((q, qIndex) => {
              const uAnswer = userAnswers[qIndex];
              const isCorrect = uAnswer === q.correcta;
              const isFav = favoriteQuestions.includes(q.id);
              return (
                <div key={qIndex} className="opo-card" style={{ padding: '1.5rem', border: isFav ? '1px solid rgba(255,179,0,0.35)' : '1px solid rgba(121,134,203,0.18)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.3rem' }}>
                    <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleDoubt(q.id)}
                      style={{ background: doubtQuestions.includes(q.id) ? 'rgba(251,191,36,0.12)' : 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', borderRadius: '6px' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={doubtQuestions.includes(q.id) ? '#fbbf24' : 'rgba(255,255,255,0.2)'} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleFavorite(q.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}>
                      <Star size={18} fill={isFav ? '#FFB300' : 'none'} color={isFav ? '#FFB300' : 'rgba(255,255,255,0.2)'} />
                    </motion.button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem', paddingRight: '2rem' }}>
                    <span className={`opo-badge ${isCorrect ? 'opo-badge-green' : uAnswer == null ? 'opo-badge-blue' : 'opo-badge-red'}`}>
                      Pregunta {qIndex + 1}{uAnswer == null ? ' — En blanco' : ''}
                    </span>
                    <span className="opo-badge opo-badge-blue">{q.bloque}</span>
                  </div>
                  <h3 className="opo-title" style={{ color: 'white', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.5 }}>{q.pregunta}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                    {q.opciones.map((opt, optIndex) => {
                      const isCorrectOpt = optIndex === q.correcta;
                      const isUserOpt = optIndex === uAnswer;
                      return (
                        <div key={optIndex} className={`opo-answer-btn ${isCorrectOpt ? 'correct' : isUserOpt ? 'incorrect' : 'disabled'}`} style={{ cursor: 'default' }}>
                          <span className="opo-letter" style={isCorrectOpt ? { background: 'rgba(74,222,128,0.2)', color: '#4ade80' } : isUserOpt ? { background: 'rgba(248,113,113,0.2)', color: '#f87171' } : {}}>
                            {String.fromCharCode(65 + optIndex)}
                          </span>
                          <span style={{ flex: 1 }}>{opt}</span>
                          {isCorrectOpt && <CheckCircle2 size={18} color="#4ade80" />}
                          {isUserOpt && !isCorrectOpt && <XCircle size={18} color="#f87171" />}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ background: 'rgba(40,53,147,0.25)', borderLeft: '3px solid #7986CB', padding: '0.9rem 1rem', borderRadius: '0 10px 10px 0' }}>
                    <div style={{ color: '#7986CB', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.35rem' }}>Explicación</div>
                    <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.88rem', margin: 0, lineHeight: 1.6 }}>{q.explicacion}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ width: '100%', maxWidth: '760px', marginTop: '1.5rem' }}>
            <button onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('menu'); }}
              className="opo-btn-primary" style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem', borderRadius: '14px' }}>
              <HomeIcon size={18} /> Terminar Revisión y Volver al Panel
            </button>
          </div>
        </div>
        <BottomNav />
        <OpoModal />
      </>
    );
  }

  // VISTA: TEST EN CURSO
  const currentQ = currentQuestions[currentQuestionIndex];
  const progressPercentage = (currentQuestionIndex / currentQuestions.length) * 100;
  const isCurrentFav = favoriteQuestions.includes(currentQ.id);

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '2rem' }}>
        <style>{globalStyles}</style>

        {/* TOPBAR */}
        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.6rem', padding: '0.75rem 0' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
            <div className="opo-logo" style={{ gap: '0.4rem' }}>
              <svg viewBox="0 0 48 48" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/>
                <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
                <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="12" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
              </svg>
              <span className="opo-logo-text" style={{ fontSize: '0.95rem' }}>El Opositor</span>
            </div>
            {isOfficialMode && <span className="opo-badge opo-badge-gold">Oficial</span>}
            {testTypeInfo === 'failed' && <span className="opo-badge opo-badge-red">Repaso Fallos</span>}
            {testTypeInfo === 'favorites' && <span className="opo-badge" style={{ background: 'rgba(255,179,0,0.12)', color: '#FFB300', border: '1px solid rgba(255,179,0,0.25)' }}>Favoritas</span>}
            {testTypeInfo === 'doubts' && <span className="opo-badge" style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}>❓ Dudosas</span>}
            {testTypeInfo === 'psico' && <span className="opo-badge" style={{ background: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' }}>🧠 Psicotécnico</span>}
            {!isReviewMode && !isOfficialMode && testTypeInfo !== 'psico' && selectedBlock !== 'Todos' && <span className="opo-badge opo-badge-blue">{selectedBlock}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className={timeLeft < 300 ? 'opo-timer-warn' : 'opo-timer-ok'}>
              <Clock size={14} /> {formatTime(timeLeft)}
            </div>
            <button onClick={async () => { const ok = await showConfirm('¿Salir del test?', 'Se perderá el progreso de este test. ¿Seguro que quieres salir?', 'exit', 'Sí, salir', 'Seguir estudiando'); if (ok) setCurrentView('menu'); }}
              style={{ background: 'rgba(255,179,0,0.12)', border: '1.5px solid rgba(255,179,0,0.4)', color: '#FFB300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontFamily: "'Sora', system-ui", fontWeight: 700, padding: '0.45rem 0.85rem', borderRadius: '10px', transition: 'all 0.2s' }}>
              <XCircle size={15} /> Salir
            </button>
          </div>
        </div>

        {/* PROGRESO */}
        <div style={{ width: '100%', maxWidth: '760px', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span className="opo-badge opo-badge-blue">{currentQ.bloque}</span>
            <span className="opo-title" style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', fontWeight: 700 }}>{currentQuestionIndex + 1} / {currentQuestions.length}</span>
          </div>
          <div className="opo-progress-bar">
            <div className="opo-progress-fill" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>

        {/* CARD PREGUNTA */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            className="opo-card"
            style={{ width: '100%', maxWidth: '760px', padding: '1.75rem', marginBottom: '1rem', border: isCurrentFav ? '1px solid rgba(255,179,0,0.4)' : '1px solid rgba(121,134,203,0.18)', position: 'relative' }}
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -48 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', display: 'flex', gap: '0.35rem' }}>
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleDoubt(currentQ.id)}
                style={{ background: doubtQuestions.includes(currentQ.id) ? 'rgba(251,191,36,0.15)' : 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', borderRadius: '8px' }}
                title="Marcar como duda">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={doubtQuestions.includes(currentQ.id) ? '#fbbf24' : 'rgba(255,255,255,0.18)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><circle cx="12" cy="17" r="0.5" fill={doubtQuestions.includes(currentQ.id) ? '#fbbf24' : 'rgba(255,255,255,0.18)'}/></svg>
              </motion.button>
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleFavorite(currentQ.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                <Star size={20} fill={isCurrentFav ? '#FFB300' : 'none'} color={isCurrentFav ? '#FFB300' : 'rgba(255,255,255,0.18)'} />
              </motion.button>
            </div>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.55, paddingRight: '2.5rem' }}>
              {currentQ.pregunta}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.65rem' }}>
              {currentQ.opciones.map((opcion, index) => {
                let extraClass = '';
                let icon = null;
                if (isOfficialMode) {
                 if (userAnswers[currentQuestionIndex] === index) { extraClass = 'selected'; icon = <CheckCircle2 size={18} color="#FFB300" />; }
                } else {
                  if (showExplanation) {
                    if (index === currentQ.correcta) { extraClass = 'correct'; icon = <CheckCircle2 size={18} color="#4ade80" />; }
                    else if (index === userAnswers[currentQuestionIndex]) { extraClass = 'incorrect'; icon = <XCircle size={18} color="#f87171" />; }
                    else extraClass = 'disabled';
                  }
                }
                return (
                  <motion.button
                    key={index}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleOptionClick(index)}
                    disabled={!isOfficialMode && showExplanation}
                    className={`opo-answer-btn ${extraClass}`}
                  >
                    <span className="opo-letter">{String.fromCharCode(65 + index)}</span>
                    <span style={{ flex: 1, lineHeight: 1.45 }}>{opcion}</span>
                    {icon && <div style={{ flexShrink: 0, marginLeft: '0.5rem' }}>{icon}</div>}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* EXPLICACIÓN */}
        <AnimatePresence>
          {!isOfficialMode && showExplanation && (
            <motion.div
              style={{ width: '100%', maxWidth: '760px', marginBottom: '1rem' }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div style={{ background: userAnswers[currentQuestionIndex] === currentQ.correcta ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', borderLeft: `4px solid ${userAnswers[currentQuestionIndex] === currentQ.correcta ? '#4ade80' : '#f87171'}`, borderRadius: '0 14px 14px 0', padding: '1.1rem 1.25rem', display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                {userAnswers[currentQuestionIndex] === currentQ.correcta
                  ? <CheckCircle2 size={22} color="#4ade80" style={{ flexShrink: 0, marginTop: '1px' }} />
                  : <XCircle size={22} color="#f87171" style={{ flexShrink: 0, marginTop: '1px' }} />
                }
                <div>
                  <div className="opo-title" style={{ color: userAnswers[currentQuestionIndex] === currentQ.correcta ? '#86efac' : '#fca5a5', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.4rem' }}>
                    {userAnswers[currentQuestionIndex] === currentQ.correcta ? '¡Respuesta Correcta!' : 'Respuesta Incorrecta'}
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.88rem', margin: 0, lineHeight: 1.6 }}>{currentQ.explicacion}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTÓN SIGUIENTE */}
        {(isOfficialMode || showExplanation) && (
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'flex-end' }}>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              disabled={isSaving}
              className="opo-btn-gold"
              style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', borderRadius: '14px', minWidth: '200px', justifyContent: 'center' }}
            >
              {isSaving ? <><Loader2 size={18} className="opo-spin" /> Guardando...</>
                : currentQuestionIndex < currentQuestions.length - 1
                  ? <><span>{userAnswers[currentQuestionIndex] != null ? 'Siguiente' : 'Pasar'}</span> <ArrowRight size={18} /></>
                  : <><span>Finalizar</span> <Award size={18} /></>
              }
            </motion.button>
          </div>
          
        )}

     </div>
      {actionToast && (
        <div style={{
          position: 'fixed', bottom: '5.5rem', left: '50%', transform: 'translateX(-50%) translateZ(0)',
          zIndex: 500, background: 'rgba(15,20,41,0.97)',
          border: `1px solid ${actionToast.color}40`,
          borderLeft: `3px solid ${actionToast.color}`,
          borderRadius: '12px', padding: '0.65rem 1.2rem',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          fontFamily: "'Sora', system-ui", fontWeight: 700, fontSize: '0.85rem',
          color: actionToast.color,
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          animation: 'toastSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards',
          whiteSpace: 'nowrap', pointerEvents: 'none',
        }}>
          {actionToast.text}
        </div>
      )}
      <OpoModal />
    </>
  );
}