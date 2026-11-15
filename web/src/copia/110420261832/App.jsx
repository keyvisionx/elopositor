import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Award, 
  History, Home as HomeIcon, BarChart3, Cloud, Loader2, UserCircle, LogOut, Lock, Mail, Train, Target, Clock, Filter, ClipboardList, KeyRound, ExternalLink, FileText, Globe, BookMarked, Star, Trash2, RefreshCw, CreditCard
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';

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
import HomePage from './Home';  // fichero renombrado: home.jsx → Home.jsx
import allQuestionsData from './preguntas.json';
import preguntasLogirail from './preguntas_logirail.json';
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
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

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

  const availableBlocks = React.useMemo(() => ['Todos', ...new Set(allQuestions.map(q => q.bloque))].filter(Boolean).sort(), [allQuestions]);

  // ==================== SISTEMA DE MODALES ====================
  const [modal, setModal] = React.useState(null);

  const showAlert = (title, message, icon = 'info') =>
    new Promise(resolve => setModal({ type:'alert', title, message, icon,
      onConfirm: () => { setModal(null); resolve(); } }));

  const showConfirm = (title, message, icon = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar') =>
    new Promise(resolve => setModal({ type:'confirm', title, message, icon, confirmText, cancelText,
      onConfirm: () => { setModal(null); resolve(true); },
      onCancel:  () => { setModal(null); resolve(false); } }));

  // ==================== EFECTOS ====================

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
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().isPremium === true) {
          setIsPremium(true);
          setCurrentView('selector');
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
    if (!user || !isPremium) {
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


  // ── Gestión del botón ATRÁS del navegador ──────────────────────────────
  useEffect(() => {
    if (currentView === 'menu' || currentView === 'selector') {
      window.history.pushState({ opoView: currentView }, '');
    }
  }, [currentView]);

  useEffect(() => {
    const handlePopState = () => {
      if (currentView === 'menu') { setCurrentView('selector'); return; }
      if (currentView === 'test') {
        showConfirm('¿Salir del test?', 'Se perderá el progreso de este test.', 'exit', 'Sí, salir', 'Seguir estudiando')
          .then(ok => { if (ok) setCurrentView('menu'); else window.history.pushState({ opoView: 'test' }, ''); });
        return;
      }
      if (['history', 'profile', 'resources', 'results', 'review'].includes(currentView)) {
        setCurrentView('menu'); return;
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentView]);

  // ==================== FUNCIONES DE AUTENTICACIÓN ====================
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthenticating(true);

    try {
      if (isLoginView) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Crear documento de usuario en Firestore (isPremium: false por defecto)
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: userCredential.user.email,
          isPremium: false,
          createdAt: new Date().toISOString()
        });
        // Enviar email de verificación
        await sendEmailVerification(userCredential.user);
        setPendingVerification(true);
      }
    } catch (error) {
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') setAuthError('Contraseña o correo incorrectos.');
      else if (error.code === 'auth/user-not-found') setAuthError('No existe una cuenta con este correo.');
      else if (error.code === 'auth/email-already-in-use') setAuthError('Ya existe una cuenta con este correo.');
      else if (error.code === 'auth/weak-password') setAuthError('La contraseña debe tener al menos 6 caracteres.');
      else setAuthError('Error de conexión. Inténtalo de nuevo.');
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
  const handleSimulatePaymentSuccess = async () => {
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
      await setDoc(progressRef, { failedIds: [], favoriteIds: [] });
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
      const historyRef = collection(db, 'users', user.uid, 'history');
      const histSnap = await getDocs(historyRef);
      await Promise.all(histSnap.docs.map(d => deleteDoc(doc(db, 'users', user.uid, 'history', d.id))));
      await deleteDoc(doc(db, 'users', user.uid, 'progress', 'data'));
      await deleteDoc(doc(db, 'users', user.uid));
      await deleteUser(user);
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
      }
    } catch (error) {
    }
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
    const minQ = convocatoria === 'logirail' ? 20 : 60;
    if (!allQuestions || allQuestions.length < minQ) { showAlert('Banco insuficiente', `Se necesitan al menos ${minQ} preguntas para el simulacro oficial.`, 'error'); return; }
    prepareAndStartTest(allQuestions, 'official');
  };

  const startNewTest = () => {
    if (!allQuestions || allQuestions.length === 0) return;
    prepareAndStartTest(allQuestions, 'random');
  };

  const startFailedTest = () => {
    if (failedQuestions.length === 0) return;
    const failedQuestionsData = allQuestions.filter(q => failedQuestions.includes(q.id));
    prepareAndStartTest(failedQuestionsData, 'failed');
  };

  const startFavoritesTest = () => {
    if (favoriteQuestions.length === 0) return;
    const favoriteQuestionsData = allQuestions.filter(q => favoriteQuestions.includes(q.id));
    prepareAndStartTest(favoriteQuestionsData, 'favorites');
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



  // ==================== ESTILOS GLOBALES ====================
  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; max-width: 100vw; margin: 0; padding: 0; }
    * { box-sizing: border-box; min-width: 0; }
    body { font-family: 'Nunito', system-ui, sans-serif; }
    .opo-title { font-family: 'Sora', system-ui; }
    @keyframes opoSpin { to { transform: rotate(360deg); } }
    @keyframes opoPulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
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
    .opo-answer-btn.selected { border-color: #283593; background: rgba(40,53,147,0.5); color: white; font-weight: 700; }
    .opo-answer-btn.correct { border-color: #4ade80; background: rgba(74,222,128,0.08); color: #86efac; font-weight: 700; }
    .opo-answer-btn.incorrect { border-color: #f87171; background: rgba(248,113,113,0.08); color: #fca5a5; font-weight: 700; }
    .opo-answer-btn.disabled { opacity: 0.35; cursor: not-allowed; }
    .opo-letter { width: 30px; height: 30px; min-width: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.8rem; background: rgba(121,134,203,0.2); color: #7986CB; transition: all 0.18s; font-family: 'Sora', system-ui; }
    .opo-answer-btn:hover:not(:disabled) .opo-letter { background: #283593; color: white; }
    .opo-answer-btn.selected .opo-letter { background: #283593; color: white; }
    .opo-answer-btn.correct .opo-letter { background: rgba(74,222,128,0.2); color: #4ade80; }
    .opo-answer-btn.incorrect .opo-letter { background: rgba(248,113,113,0.2); color: #f87171; }
    .opo-timer-ok { font-family: 'Sora', system-ui; font-weight: 700; color: #7986CB; background: rgba(40,53,147,0.3); border: 1.5px solid rgba(121,134,203,0.25); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; }
    .opo-timer-warn { font-family: 'Sora', system-ui; font-weight: 700; color: #f87171; background: rgba(248,113,113,0.1); border: 1.5px solid rgba(248,113,113,0.35); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; animation: opoPulse 1.5s ease-in-out infinite; }
    .opo-screen { min-height: 100vh; background: #0f1429; padding: 0.75rem; overflow-x: hidden; width: 100%; }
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
  const OpoModal = () => {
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
  };

  // ==================== COMPONENTE BOTTOM NAV GLOBAL ====================
  const BottomNav = () => (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200,
      background: 'rgba(15,20,41,0.97)',
      borderTop: '1px solid rgba(121,134,203,0.15)',
      backdropFilter: 'blur(16px)',
      display: 'flex', alignItems: 'center',
      padding: '0.5rem 0 calc(0.5rem + env(safe-area-inset-bottom))',
    }}>
      {[
        { icon: <HomeIcon size={22} />, label: 'Inicio', action: () => setCurrentView('selector'), active: currentView === 'selector' },
        { icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>, label: 'Buscar', action: () => showAlert('Próximamente', 'El buscador estará disponible en la próxima actualización.', 'info'), active: false },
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

  // ==================== RENDERIZADO DE VISTAS ====================

  // VISTA HOME — landing page pública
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
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center' }}>
                {isLoginView ? 'Inicia sesión' : 'Crea tu cuenta gratis'}
              </h2>

              {authError && (
                <div style={{ background: 'rgba(226,75,74,0.12)', border: '1px solid rgba(226,75,74,0.3)', borderRadius: '10px', padding: '0.75rem 1rem', color: '#f87171', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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
                <button type="submit" disabled={isAuthenticating} className="opo-btn-gold"
                  style={{ padding: '0.95rem', marginTop: '0.3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  {isAuthenticating ? <Loader2 size={18} className="opo-spin" /> : (isLoginView ? 'Entrar al Simulador' : 'Registrarme y Entrar')}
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
                <button onClick={() => { setIsLoginView(!isLoginView); setAuthError(''); }}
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
    return (
      <>
        <ConvocatoriaSelector
          user={user}
          onSelect={(id) => { setConvocatoria(id); setCurrentView('menu'); }}
          onGoToProfile={() => setCurrentView('profile')}
          onLogout={handleLogout}
        />
        <BottomNav />
      </>
    );
  }

  if (currentView === 'paywall') {
    return (
      <>
      <Paywall user={user} onPaymentSuccess={handleSimulatePaymentSuccess} />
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

    return (
      <>
        <motion.div
          className="opo-screen"
          style={{ display: 'flex', justifyContent: 'center', padding: '0 0.75rem 5.5rem' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <style>{globalStyles}</style>
          <div style={{ maxWidth: '720px', width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.75rem' }}>

            {/* HEADER — limpio */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'rgba(26,35,126,0.5)', borderRadius: '16px',
              border: '1px solid rgba(121,134,203,0.15)',
              padding: '0.75rem 1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <svg viewBox="0 0 48 48" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#1a237e"/>
                  <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
                  <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="12" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
                </svg>
                <div>
                  <div style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.95rem', color: 'white' }}>
                    El Opositor<span style={{ color: '#FFB300' }}>.</span>
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', letterSpacing: '0.04em', fontFamily: "'Nunito', system-ui" }}>
                    {convocatoria === 'logirail' ? '🚃 OPE LogiRAIL' : '🚂 OPE Renfe'}
                  </div>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.93 }} onClick={handleLogout} title="Cerrar sesión"
                style={{ background: 'rgba(255,179,0,0.08)', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '10px', padding: '0.5rem 0.9rem', color: '#FFB300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: "'Nunito', system-ui", fontSize: '0.8rem', fontWeight: 700 }}>
                <LogOut size={14} /> Salir
              </motion.button>
            </div>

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

            {/* SIMULACRO OFICIAL */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={startOfficialTest}
              disabled={convocatoria === 'logirail' ? allQuestions.length < 20 : allQuestions.length < 60}
              className="opo-btn-gold"
              style={{ padding: '1.1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', borderRadius: '16px', fontSize: '1rem' }}
            >
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  <Award size={20} /> Simulacro Examen Oficial
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(26,18,0,0.55)', fontWeight: 600, marginTop: '0.2rem', fontFamily: "'Nunito', system-ui" }}>
                  {convocatoria === 'logirail' ? '20 preguntas · 90 min · Sin penalización' : '60 preguntas · 90 min · Penalización -0.33'}
                </div>
              </div>
              <ArrowRight size={20} />
            </motion.button>

            {/* FILTRO DE BLOQUES */}
            <div className="opo-card-white" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '160px' }}>
                <Filter size={16} color="#7986CB" />
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>Filtrar por tema:</span>
              </div>
              <select value={selectedBlock} onChange={e => setSelectedBlock(e.target.value)}
                className="opo-input" style={{ flex: 2, minWidth: '180px', padding: '0.6rem 1rem' }}>
                {availableBlocks.map(block => (
                  <option key={block} value={block}>
                    {block === 'Todos' ? 'Todos los temas' : block}
                  </option>
                ))}
              </select>
            </div>

            {/* BOTONES DE MODO */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
              {[
                { onClick: startNewTest, disabled: availableForSelected === 0, className: 'opo-btn-primary', icon: <BookOpen size={18} />, label: 'Test Estudio', sub: `${Math.min(availableForSelected, TEST_LENGTH)} preguntas` },
                { onClick: startFailedTest, disabled: failedQuestions.length === 0, className: failedQuestions.length > 0 ? 'opo-btn-danger' : 'opo-btn-outline', icon: <Target size={18} />, label: 'Falladas', sub: `${failedQuestions.length} pendientes` },
                { onClick: startFavoritesTest, disabled: favoriteQuestions.length === 0, className: 'opo-btn-outline', icon: <Star size={18} />, label: 'Favoritas', sub: `${favoriteQuestions.length} guardadas`, extraStyle: { borderColor: 'rgba(255,179,0,0.35)', color: '#FFB300' } },
                { onClick: () => setCurrentView('history'), disabled: false, className: 'opo-btn-outline', icon: <History size={18} />, label: 'Historial', sub: 'Ver resultados' },
              ].map((btn, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.95 }}
                  onClick={btn.onClick}
                  disabled={btn.disabled}
                  className={btn.className}
                  style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', borderRadius: '16px', fontSize: '0.9rem', ...(btn.extraStyle || {}) }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{btn.icon} {btn.label}</div>
                  <span style={{ fontSize: '0.75rem', opacity: 0.7, fontFamily: "'Nunito', system-ui", fontWeight: 600 }}>{btn.sub}</span>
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
          </div>
        </motion.div>
        <BottomNav />
        <OpoModal />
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
                  {user?.email?.[0]?.toUpperCase()}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'white', fontWeight: 700, fontFamily: "\'Sora\', system-ui", fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                  <span className="opo-badge opo-badge-gold">✦ Premium</span>
                  {joinDate && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', display: 'flex', alignItems: 'center' }}>Desde {joinDate}</span>}
                </div>
              </div>
            </div>

            {/* Suscripción */}
            <Section icon={<CreditCard size={15} color="#FFB300" />} title="Suscripción y Acceso">
              <div style={{ background: 'linear-gradient(135deg, rgba(255,179,0,0.1), rgba(255,179,0,0.04))', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ color: '#FFB300', fontFamily: "\'Sora\', system-ui", fontWeight: 800, fontSize: '0.95rem' }}>Plan Premium</div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: '0.2rem' }}>Acceso completo · Pago único · Sin vencimiento</div>
                </div>
                <span style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)', color: '#4ade80', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: '99px', whiteSpace: 'nowrap' }}>● Activo</span>
              </div>
              <Row label="Plan" value="Premium — Pago único" valueColor="#FFB300" />
              <Row label="Estado" value="Activo" valueColor="#4ade80" />
              {joinDate && <Row label="Fecha de acceso" value={joinDate} />}
              <Row label="Renovación" value="No aplica" valueColor="rgba(255,255,255,0.4)" />
              <p style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.75rem', lineHeight: 1.6, marginTop: '1rem', marginBottom: 0 }}>
                Tu acceso es de por vida. Para cualquier incidencia escríbenos a <span style={{ color: '#FFB300' }}>perezperezleocadio@gmail.com</span>
              </p>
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
                        <span className={`opo-badge ${record.type === 'Simulacro Oficial' ? 'opo-badge-gold' : record.type === 'Repaso Falladas' ? 'opo-badge-red' : record.type === 'Test Favoritas' ? 'opo-badge-blue' : 'opo-badge-blue'}`}>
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

  // VISTA: RESULTADOS
  if (currentView === 'results') {
    const actualTestLength = currentQuestions.length;
    const passed = testResult.percentage >= 50;
    const durationUsed = (isOfficialMode ? 90 * 60 : 45 * 60) - timeLeft;

    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem 1rem 6rem' }}>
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

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('review'); }}
                  className="opo-btn-outline" style={{ padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                  <ClipboardList size={17} /> Revisar Respuestas
                </motion.button>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={isOfficialMode ? startOfficialTest : (testTypeInfo === 'failed' ? startFailedTest : (testTypeInfo === 'favorites' ? startFavoritesTest : startNewTest))}
                    className="opo-btn-primary" style={{ flex: 1, padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                    <RotateCcw size={16} /> Repetir
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCurrentView('menu')} className="opo-btn-outline"
                    style={{ flex: 1, padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                    <HomeIcon size={16} /> Panel
                  </motion.button>
                </div>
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
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem', position: 'sticky', top: '0.75rem', zIndex: 10, background: '#0f1429', padding: '0.5rem 0' }}>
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
                  <button onClick={() => toggleFavorite(q.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
                    <Star size={20} fill={isFav ? '#FFB300' : 'none'} color={isFav ? '#FFB300' : 'rgba(255,255,255,0.2)'} />
                  </button>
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
            {!isReviewMode && !isOfficialMode && selectedBlock !== 'Todos' && <span className="opo-badge opo-badge-blue">{selectedBlock}</span>}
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
            <button onClick={() => toggleFavorite(currentQ.id)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}>
              <Star size={22} fill={isCurrentFav ? '#FFB300' : 'none'} color={isCurrentFav ? '#FFB300' : 'rgba(255,255,255,0.18)'} />
            </button>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.55, paddingRight: '2.5rem' }}>
              {currentQ.pregunta}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.65rem' }}>
              {currentQ.opciones.map((opcion, index) => {
                let extraClass = '';
                let icon = null;
                if (isOfficialMode) {
                  if (userAnswers[currentQuestionIndex] === index) { extraClass = 'selected'; icon = <CheckCircle2 size={18} color="#7986CB" />; }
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
      <OpoModal />
    </>
  );
}