import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Award, 
  History, Home, BarChart3, Cloud, Loader2, UserCircle, LogOut, Lock, Mail, Train, Target, Clock, Filter, ClipboardList, KeyRound, ExternalLink, FileText, Globe, BookMarked, Star, Trash2, RefreshCw
} from 'lucide-react';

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
  updatePassword
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, onSnapshot, 
  doc, setDoc, arrayUnion, arrayRemove, getDocs, deleteDoc, getDoc
} from 'firebase/firestore';

// IMPORTACIONES LOCALES
import Paywall from './Paywall'; // Tu nuevo componente de pago
import allQuestionsData from './preguntas.json'; // Tu banco de preguntas

// Tus claves reales de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDGA27jzHjmIFWSrcIllLVDlfCOdRL3Oqo",
  authDomain: "oposrenfe.firebaseapp.com",
  projectId: "oposrenfe",
  storageBucket: "oposrenfe.firebasestorage.app",
  messagingSenderId: "315022851104",
  appId: "1:315022851104:web:47ea4154052e69db239045",
  measurementId: "G-LM45VDMKFW"
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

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
  const [currentView, setCurrentView] = useState('menu'); 
  
  // Estados de Autenticación y Premium
  const [user, setUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false); 
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoginView, setIsLoginView] = useState(true); 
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
  const [allQuestions] = useState(allQuestionsData || []);
  const [selectedBlock, setSelectedBlock] = useState('Todos');

  // Estados del Test
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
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

  const availableBlocks = ['Todos', ...new Set(allQuestions.map(q => q.bloque))].filter(Boolean).sort();

  // ==================== EFECTOS ====================

  // Lógica del Temporizador
  useEffect(() => {
    let interval = null;
    if (currentView === 'test' && !showExplanation && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (currentView === 'test' && timeLeft === 0 && !showExplanation) {
      alert("¡Tiempo agotado! El test se enviará automáticamente.");
      finishTestAndSave();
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
          setCurrentView('menu');
        } else {
          setIsPremium(false);
          setCurrentView('paywall'); // Si no es premium, lo mandamos a pagar
        }
      } else {
        setIsPremium(false);
        setCurrentView('login');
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
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: userCredential.user.email,
          isPremium: false, // Por defecto no han pagado
          createdAt: new Date().toISOString()
        });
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
      setCurrentView('menu');
      alert("¡Pago simulado con éxito! Bienvenido al simulador Premium.");
    } catch (error) {
      console.error("Error al actualizar estado premium:", error);
    }
  };

  // ==================== HERRAMIENTAS RÁPIDAS ====================
  const forceSync = () => {
    const btn = document.getElementById('sync-btn');
    if(btn) {
      btn.classList.add('animate-spin');
      setTimeout(() => btn.classList.remove('animate-spin'), 1000);
    }
  };

  const resetStatistics = async () => {
    if(!user) return;
    const confirm1 = window.confirm("⚠️ ATENCIÓN: Estás a punto de borrar TODO tu historial y estadísticas.\n\n¿Seguro que quieres empezar de cero?");
    if (!confirm1) return;
    const confirm2 = window.confirm("¿Última confirmación? Esta acción NO se puede deshacer.");
    if (!confirm2) return;

    setIsResetting(true);
    try {
      const historyRef = collection(db, 'users', user.uid, 'history');
      const snapshot = await getDocs(historyRef);
      const deletePromises = snapshot.docs.map(docSnap => deleteDoc(doc(db, 'users', user.uid, 'history', docSnap.id)));
      await Promise.all(deletePromises);
      const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
      await setDoc(progressRef, { failedIds: [], favoriteIds: [] });
      alert("Estadísticas e historial reseteados correctamente. ¡A por todas!");
    } catch (error) {
      console.error("Error al resetear:", error);
      alert("Hubo un error al intentar resetear los datos.");
    } finally {
      setIsResetting(false);
    }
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
      console.error("Error al actualizar favoritos:", error);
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
      alert(`No hay suficientes preguntas para este modo.`);
      return;
    }

    const testLength = isOfficial ? 60 : TEST_LENGTH;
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
    setSelectedOption(null);
    setShowExplanation(false);
    setTimeLeft(duration); 
    setUserAnswers(new Array(questionsToPick).fill(null)); 
    setCurrentView('test');
  };

  const startOfficialTest = () => {
    if (!allQuestions || allQuestions.length < 60) return alert("Error: Necesitas al menos 60 preguntas.");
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
      setSelectedOption(null);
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
    if (isOfficialMode) rawScore = correct - (incorrect * 0.333);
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
          await setDoc(progressRef, { failedIds: arrayUnion(...newFailedIds) }, { merge: true }).catch(console.error);
        }
        if (resolvedFailedIds.length > 0) {
          await setDoc(progressRef, { failedIds: arrayRemove(...resolvedFailedIds) }, { merge: true }).catch(console.error);
        }
      } catch (error) {
        console.error("Error guardando progreso:", error);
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


  // ==================== RENDERIZADO DE VISTAS ====================

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-[#50287D] animate-spin mb-4" />
        <h2 className="text-xl font-bold text-slate-700">Cargando Plataforma...</h2>
      </div>
    );
  }

  // VISTA 0: PANTALLA DE LOGIN
  if (currentView === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          <div className="bg-[#50287D] p-8 text-center text-white">
            <Train className="w-16 h-16 mx-auto mb-4 opacity-90" />
            <h1 className="text-3xl font-bold mb-1">Tests Oposiciones</h1>
            <p className="text-purple-200">Operador Comercial Renfe</p>
          </div>
          
          <div className="p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
              {isLoginView ? 'Inicia sesión en tu cuenta' : 'Crea tu cuenta gratis'}
            </h2>

            {authError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium mb-4 text-center border border-red-100">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#50287D] focus:border-transparent outline-none transition-all"
                    placeholder="opositor@ejemplo.com"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#50287D] focus:border-transparent outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isAuthenticating}
                className="w-full bg-[#50287D] hover:bg-[#3f1f63] text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex justify-center items-center gap-2 mt-2 disabled:opacity-70"
              >
                {isAuthenticating ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLoginView ? 'Entrar al Simulador' : 'Registrarme y Entrar')}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-600">
              {isLoginView ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
              <button 
                onClick={() => {setIsLoginView(!isLoginView); setAuthError('');}}
                className="ml-2 font-bold text-[#50287D] hover:underline focus:outline-none"
              >
                {isLoginView ? 'Regístrate aquí' : 'Inicia sesión'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VISTA 0.5: PAYWALL (USUARIOS QUE NO HAN PAGADO)
  if (currentView === 'paywall') {
    return <Paywall user={user} onSimulatePayment={handleSimulatePaymentSuccess} />;
  }

  // VISTA 1: MENÚ PRINCIPAL
  if (currentView === 'menu') {
    const totalTests = testHistory.length;
    const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((acc, curr) => acc + curr.percentage, 0) / totalTests) : 0;
    const passedTests = testHistory.filter(t => t.percentage >= 50).length;

    const availableForSelected = selectedBlock === 'Todos' 
      ? allQuestions.length 
      : allQuestions.filter(q => q.bloque === selectedBlock).length;

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex items-center justify-center">
        <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          
          <div className="bg-[#50287D] p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 opacity-90" />
              <div>
                <h1 className="text-2xl font-bold">Tests Oposiciones RENFE</h1>
                <p className="text-purple-200 text-sm">Panel de Opositor</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t border-purple-600 md:border-0 pt-4 md:pt-0">
              <button 
                onClick={() => setCurrentView('profile')}
                className="flex items-center gap-2 hover:bg-purple-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                title="Ver mi perfil y estadísticas"
              >
                <UserCircle className="w-6 h-6 text-purple-200" />
                <span className="text-sm font-medium truncate max-w-[120px] md:max-w-[150px]">Mi perfil</span>
              </button>
              <button 
                onClick={handleLogout}
                className="bg-purple-800 hover:bg-purple-900 px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" /> <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          </div>
          
          <div className="p-6 md:p-8 flex flex-col gap-6">
            
            {/* 1. SIMULACRO OFICIAL */}
            <div>
              <button 
                onClick={startOfficialTest}
                disabled={allQuestions.length < 60}
                className="w-full bg-gradient-to-r from-[#50287D] to-[#7b3ebf] hover:from-[#3f1f63] hover:to-[#50287D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md flex justify-between items-center group"
              >
                <div className="flex flex-col items-start text-left">
                  <span className="flex items-center gap-2 text-lg"><Award className="w-6 h-6"/> Simulacro Examen Oficial</span>
                  <span className="text-sm font-medium text-purple-200 mt-0.5">60 preguntas • 90 min • Penalización por fallos (-0.33)</span>
                </div>
                <ArrowRight className="w-6 h-6 opacity-80 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* 2. FILTRADOR DE TEMAS */}
            <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-[#50287D]" />
                <div>
                  <label className="block text-sm font-bold text-[#50287D] mb-1">Filtrar por Tema Oficial:</label>
                  <p className="text-xs text-slate-500">Selecciona un bloque para estudiar un tema específico.</p>
                </div>
              </div>
              <select
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                className="w-full md:w-auto bg-white border border-slate-200 text-slate-700 font-medium rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#50287D] focus:border-transparent shadow-sm cursor-pointer"
              >
                {availableBlocks.map(block => (
                  <option key={block} value={block}>
                    {block === 'Todos' ? '📚 Todos los temas mezclados' : `📄 ${block}`}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. DIFERENTES TESTS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button 
                onClick={startNewTest}
                disabled={availableForSelected === 0}
                className="bg-white border-2 border-[#50287D] hover:bg-purple-50 text-[#50287D] font-bold py-3 px-4 rounded-xl transition-all flex flex-col justify-center items-center gap-1 h-full"
              >
                <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> Test Estudio</span>
                <span className="text-xs font-normal opacity-80">({Math.min(availableForSelected, TEST_LENGTH)} pregs)</span>
              </button>
              
              <button 
                onClick={startFailedTest}
                disabled={failedQuestions.length === 0 || allQuestions.length === 0}
                className="bg-red-500 hover:bg-red-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm flex flex-col justify-center items-center gap-1 h-full"
                title={failedQuestions.length === 0 ? "No tienes fallos pendientes" : "Repasar errores"}
              >
                <span className="flex items-center gap-1"><Target className="w-4 h-4" /> Falladas</span>
                <span className="text-xs font-medium opacity-90">({failedQuestions.length} pendientes)</span>
              </button>

              <button 
                onClick={startFavoritesTest}
                disabled={favoriteQuestions.length === 0 || allQuestions.length === 0}
                className="bg-amber-400 hover:bg-amber-500 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm flex flex-col justify-center items-center gap-1 h-full"
                title={favoriteQuestions.length === 0 ? "No tienes favoritas" : "Test de favoritas"}
              >
                <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-current" /> Favoritas</span>
                <span className="text-xs font-medium opacity-90">({favoriteQuestions.length} guardadas)</span>
              </button>

              <button 
                onClick={() => setCurrentView('history')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all flex flex-col justify-center items-center gap-1 h-full"
              >
                <span className="flex items-center gap-1"><History className="w-4 h-4" /> Historial</span>
                <span className="text-xs font-normal opacity-70">Ver notas</span>
              </button>
            </div>

            <hr className="border-slate-100 my-2" />

            {/* 4. TU RENDIMIENTO GLOBAL */}
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-xl font-bold text-slate-800">Tu Rendimiento Global</h2>
                
                <div className="flex items-center gap-2">
                   <button 
                     onClick={forceSync}
                     className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
                     title="Sincronizar progreso"
                   >
                     <RefreshCw id="sync-btn" className="w-4 h-4" />
                   </button>
                   <a 
                     href="https://core.opentext.eu/pdfjs/web/viewer.html?shortLink=2a64b3189a8560b5be9f180fa05af5e8adfeb673041b62fb"
                     target="_blank"
                     rel="noopener noreferrer"
                     className="p-1.5 text-slate-400 hover:text-[#50287D] hover:bg-purple-50 rounded-md transition-colors"
                     title="Abrir PDF del Temario Oficial"
                   >
                     <BookOpen className="w-4 h-4" />
                   </a>
                   <button 
                     onClick={resetStatistics}
                     disabled={isResetting}
                     className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                     title="Resetear todas las estadísticas e historial"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center shadow-sm">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase block mb-1">Tests Hechos</span>
                  <p className="text-2xl sm:text-3xl font-black text-[#50287D]">{totalTests}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center shadow-sm">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase block mb-1">Nota Media</span>
                  <p className="text-2xl sm:text-3xl font-black text-[#50287D]">{avgScore}<span className="text-sm text-slate-400">%</span></p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center shadow-sm">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase block mb-1">Aprobados</span>
                  <p className="text-2xl sm:text-3xl font-black text-green-600">{passedTests}</p>
                </div>
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-center shadow-sm flex flex-col justify-center">
                  <span className="text-[10px] sm:text-xs text-red-500 font-bold uppercase block mb-1">Por Repasar</span>
                  <div className="flex items-baseline justify-center gap-1">
                     <p className="text-2xl sm:text-3xl font-black text-red-600">{failedQuestions.length}</p>
                     <span className="text-xs text-red-400 font-bold">fallos</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. RECURSOS Y TEMARIO */}
            <button 
              onClick={() => setCurrentView('resources')}
              className="w-full bg-blue-50 border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-100 text-blue-700 font-bold py-3 rounded-xl transition-all flex justify-center items-center gap-2 mt-2"
            >
              Recursos y Temario Oficial <BookMarked className="w-5 h-5" />
            </button>

          </div>
        </div>
      </div>
    );
  }

  // VISTA: RECURSOS Y TEMARIO
  if (currentView === 'resources') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex justify-center">
        <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8 h-fit">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 border-b border-slate-100 pb-4 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#50287D] flex items-center gap-2">
                <BookMarked className="w-6 h-6" /> Recursos y Enlaces Útiles
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Documentación oficial y ayuda para la preparación de tu OPE.
              </p>
            </div>
            <button 
              onClick={() => setCurrentView('menu')}
              className="text-slate-500 hover:text-[#50287D] flex items-center gap-1 font-semibold transition-colors bg-slate-100 hover:bg-purple-50 px-4 py-2 rounded-lg shrink-0"
            >
              <Home className="w-5 h-5" /> Volver al Panel
            </button>
          </div>

          <div className="space-y-4">
            <a 
              href="https://core.opentext.eu/pdfjs/web/viewer.html?shortLink=2a64b3189a8560b5be9f180fa05af5e8adfeb673041b62fb" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-xl border border-slate-200 hover:border-[#50287D] hover:bg-purple-50 transition-all cursor-pointer"
            >
              <div className="bg-red-100 p-3 rounded-lg text-red-600 group-hover:bg-red-500 group-hover:text-white transition-colors">
                <FileText className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#50287D] transition-colors">Temario Completo OPE 2026 (PDF)</h3>
                <p className="text-sm text-slate-500 mt-1">Accede al documento oficial en línea con todos los bloques y normativa a estudiar.</p>
              </div>
              <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-[#50287D] sm:self-center self-end" />
            </a>

            <a 
              href="https://empleo.renfe.com/COM/go/Comercio/8736102/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-xl border border-slate-200 hover:border-[#50287D] hover:bg-purple-50 transition-all cursor-pointer"
            >
              <div className="bg-[#50287D]/10 p-3 rounded-lg text-[#50287D] group-hover:bg-[#50287D] group-hover:text-white transition-colors">
                <Train className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#50287D] transition-colors">Página Oficial de Empleo Renfe</h3>
                <p className="text-sm text-slate-500 mt-1">Portal corporativo de Renfe con las bases de la convocatoria, plazos y requisitos.</p>
              </div>
              <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-[#50287D] sm:self-center self-end" />
            </a>

            <a 
              href="https://blog.comoserferroviario.es/2026/02/19/oep-renfe-2026-operador-comercial-convocatoria.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-xl border border-slate-200 hover:border-[#50287D] hover:bg-purple-50 transition-all cursor-pointer"
            >
              <div className="bg-blue-100 p-3 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Globe className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#50287D] transition-colors">Blog: Cómo ser Ferroviario</h3>
                <p className="text-sm text-slate-500 mt-1">Consejos, guías y análisis detallado de la convocatoria 2026 por expertos del sector.</p>
              </div>
              <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-[#50287D] sm:self-center self-end" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // VISTA DE PERFIL Y ESTADÍSTICAS
  if (currentView === 'profile') {
    const blockStats = calculateBlockStats();

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex justify-center">
        <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8 h-fit">
          <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-[#50287D] flex items-center gap-2">
                <UserCircle className="w-6 h-6" /> Mi Perfil
              </h2>
              <p className="text-sm text-slate-500 mt-1">{user?.email}</p>
            </div>
            <button 
              onClick={() => setCurrentView('menu')}
              className="text-slate-500 hover:text-[#50287D] flex items-center gap-1 font-semibold transition-colors bg-slate-100 hover:bg-purple-50 px-4 py-2 rounded-lg"
            >
              <Home className="w-5 h-5" /> Volver
            </button>
          </div>

          <div className="mb-10">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#50287D]" /> Rendimiento por Bloque Temático
            </h3>
            
            {blockStats.length === 0 ? (
              <div className="bg-slate-50 p-6 rounded-xl text-center text-slate-500 border border-slate-100">
                Aún no hay suficientes datos. Completa tests para ver tus estadísticas.
              </div>
            ) : (
              <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-100">
                {blockStats.map((stat, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-slate-700 truncate pr-4" title={stat.name}>{stat.name}</span>
                      <span className={`${stat.percentage >= 50 ? 'text-green-600' : 'text-red-500'}`}>
                        {stat.percentage}% ({stat.correct}/{stat.total})
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${stat.percentage >= 50 ? 'bg-green-500' : 'bg-red-500'}`}
                        style={{ width: `${stat.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-8">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#50287D]" /> Cambiar Contraseña
            </h3>
            
            {passwordMessage.text && (
              <div className={`p-3 rounded-lg text-sm font-medium mb-4 border ${passwordMessage.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                {passwordMessage.text}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                <input 
                  type="password" 
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#50287D] focus:border-transparent outline-none transition-all"
                  placeholder="Nueva contraseña (mín. 6 char)"
                  minLength={6}
                />
              </div>
              <button 
                type="submit" 
                disabled={isUpdatingPassword || newPassword.length < 6}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Actualizar'}
              </button>
            </form>
          </div>

        </div>
      </div>
    );
  }

  // VISTA 2: HISTORIAL
  if (currentView === 'history') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex justify-center">
        <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8 h-fit">
          <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-[#50287D] flex items-center gap-2">
                <History className="w-6 h-6" /> Historial de Pruebas
              </h2>
              <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                <Cloud className="w-4 h-4 text-blue-500" /> Sincronizado en la nube
              </p>
            </div>
            <button 
              onClick={() => setCurrentView('menu')}
              className="text-slate-500 hover:text-[#50287D] flex items-center gap-1 font-semibold transition-colors bg-slate-100 hover:bg-purple-50 px-4 py-2 rounded-lg"
            >
              <Home className="w-5 h-5" /> Volver
            </button>
          </div>

          {testHistory.length === 0 ? (
            <div className="text-center py-16 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-40 text-[#50287D]" />
              <p className="text-lg font-medium">Aún no hay datos</p>
              <p className="text-sm">Tus resultados aparecerán aquí al finalizar un test.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {testHistory.map((record) => (
                <div key={record.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="mb-2 sm:mb-0">
                    <span className="text-slate-800 font-bold block">{formatDate(record.date)}</span>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className={`text-[10px] sm:text-xs uppercase tracking-wide font-bold px-2 py-0.5 rounded-full ${record.type === 'Simulacro Oficial' ? 'bg-[#50287D] text-white' : record.type === 'Test Favoritas' ? 'bg-amber-100 text-amber-700' : record.type === 'Repaso Falladas' ? 'bg-red-100 text-red-600' : record.type?.includes('Tema') ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {record.type || 'Test Aleatorio'}
                      </span>
                      {record.timeSpent !== undefined && (
                        <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                          <Clock className="w-3 h-3" /> {formatTime(record.timeSpent)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 mt-3 sm:mt-0">
                    <div className="text-right">
                      <span className="text-sm text-slate-500 block">{record.type === 'Simulacro Oficial' ? 'Aciertos Netos' : 'Aciertos'}</span>
                      <span className="font-black text-xl text-[#50287D]">{record.type === 'Simulacro Oficial' ? record.score.toFixed(2) : record.score} <span className="text-sm text-slate-400 font-medium">/ {record.total}</span></span>
                    </div>
                    <span className={`px-4 py-2 rounded-lg font-bold text-center min-w-[80px] ${record.percentage >= 50 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {record.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // VISTA 3: RESULTADOS
  if (currentView === 'results') {
    const actualTestLength = currentQuestions.length;
    const passed = testResult.percentage >= 50;
    const durationUsed = (isOfficialMode ? 90 * 60 : 45 * 60) - timeLeft;
    
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          <div className={`p-8 text-center ${passed ? 'bg-green-50' : 'bg-red-50'} border-b ${passed ? 'border-green-100' : 'border-red-100'}`}>
            <Award className={`w-24 h-24 mx-auto mb-4 ${passed ? 'text-green-500' : 'text-red-500'}`} />
            <h2 className="text-3xl font-bold text-slate-800 mb-2">
              {isOfficialMode ? 'Simulacro Finalizado' : 'Test Finalizado'}
            </h2>
            <p className={`text-xl font-bold ${passed ? 'text-green-700' : 'text-red-700'}`}>
              {passed ? '¡Prueba Superada!' : 'Prueba No Superada'}
            </p>
          </div>
          
          <div className="p-8 text-center">
            
            {isOfficialMode && (
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 text-center">
                <div className="bg-green-50 border border-green-100 p-3 rounded-xl">
                  <p className="text-[10px] sm:text-xs text-green-600 font-bold uppercase">Aciertos</p>
                  <p className="text-xl sm:text-2xl font-black text-green-700">{testResult.correct}</p>
                </div>
                <div className="bg-red-50 border border-red-100 p-3 rounded-xl">
                  <p className="text-[10px] sm:text-xs text-red-600 font-bold uppercase">Fallos</p>
                  <p className="text-xl sm:text-2xl font-black text-red-700">{testResult.incorrect}</p>
                </div>
                <div className="bg-slate-100 border border-slate-200 p-3 rounded-xl">
                  <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase">Blancos</p>
                  <p className="text-xl sm:text-2xl font-black text-slate-700">{testResult.blank}</p>
                </div>
              </div>
            )}

            <div className="text-6xl font-black text-[#50287D] mb-2">
              {testResult.percentage}<span className="text-3xl text-slate-400">%</span>
            </div>
            
            <div className="text-slate-600 mb-8">
               <p className="text-lg font-medium">
                  {isOfficialMode 
                    ? `Puntuación Real: ${testResult.rawScore.toFixed(2)} / ${actualTestLength}`
                    : `Aciertos: ${testResult.correct} / ${actualTestLength}`
                  }
               </p>
               <p className="text-sm font-semibold mt-2 flex justify-center items-center gap-1.5 text-slate-500 bg-slate-100 w-fit mx-auto px-3 py-1 rounded-full">
                 <Clock className="w-4 h-4" /> Tiempo empleado: {formatTime(durationUsed)}
               </p>
            </div>
            
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setCurrentView('review');
                }}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold py-3 px-4 rounded-xl transition-all flex justify-center items-center gap-2"
              >
                <ClipboardList className="w-5 h-5" /> Revisar Respuestas
              </button>

              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={isOfficialMode ? startOfficialTest : (testTypeInfo === 'failed' ? startFailedTest : (testTypeInfo === 'favorites' ? startFavoritesTest : startNewTest))}
                  className="flex-1 bg-[#50287D] hover:bg-[#3f1f63] text-white font-bold py-3 px-4 rounded-xl transition-all shadow flex justify-center items-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" /> Repetir
                </button>
                <button 
                  onClick={() => setCurrentView('menu')}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all flex justify-center items-center gap-2"
                >
                  <Home className="w-5 h-5" /> Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VISTA 4: REVISIÓN DEL EXAMEN
  if (currentView === 'review') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-4xl flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-100 sticky top-4 z-10">
          <h2 className="text-xl font-bold text-[#50287D] flex items-center gap-2">
            <ClipboardList className="w-6 h-6" /> Revisión del Examen
          </h2>
          <button 
            onClick={() => setCurrentView('results')} 
            className="text-slate-500 hover:text-[#50287D] flex items-center gap-1 font-semibold transition-colors bg-slate-100 hover:bg-purple-50 px-4 py-2 rounded-lg"
          >
            Volver a Nota
          </button>
        </div>

        <div className="w-full max-w-4xl space-y-6">
          {currentQuestions.map((q, qIndex) => {
             const uAnswer = userAnswers[qIndex];
             const isCorrect = uAnswer === q.correcta;
             const isFav = favoriteQuestions.includes(q.id);
             
             return (
               <div key={qIndex} className={`bg-white rounded-2xl shadow-sm border ${isFav ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-100'} p-6 md:p-8 relative`}>
                  
                  <button 
                    onClick={() => toggleFavorite(q.id)}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 transition-colors"
                    title={isFav ? "Quitar de favoritas" : "Marcar como favorita"}
                  >
                    <Star className={`w-6 h-6 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                  </button>

                  <div className="flex flex-wrap items-center gap-2 mb-4 pr-10">
                    <span className={`px-3 py-1 rounded-md text-xs font-bold text-white ${isCorrect ? 'bg-green-500' : uAnswer === null || uAnswer === undefined ? 'bg-slate-400' : 'bg-red-500'}`}>
                      Pregunta {qIndex + 1} {uAnswer === null || uAnswer === undefined ? '(En blanco)' : ''}
                    </span>
                    <span className="text-xs font-bold text-[#50287D] bg-purple-50 px-3 py-1 rounded-md uppercase">{q.bloque}</span>
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-slate-800 mb-6">{q.pregunta}</h3>
                  
                  <div className="space-y-3 mb-6">
                    {q.opciones.map((opt, optIndex) => {
                       let optClass = "p-4 rounded-xl border-2 text-sm md:text-base flex items-start gap-3 ";
                       let icon = null;
                       
                       if (optIndex === q.correcta) {
                         optClass += "border-green-500 bg-green-50 text-green-800 font-bold";
                         icon = <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0 ml-auto" />;
                       } else if (optIndex === uAnswer) {
                         optClass += "border-red-500 bg-red-50 text-red-800 font-bold";
                         icon = <XCircle className="w-6 h-6 text-red-500 shrink-0 ml-auto" />;
                       } else {
                         optClass += "border-slate-100 bg-slate-50 text-slate-500 opacity-70";
                       }
                       
                       return (
                         <div key={optIndex} className={optClass}>
                           <span className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center font-bold text-sm mt-0.5 ${optIndex === q.correcta ? 'bg-green-200 text-green-800' : optIndex === uAnswer ? 'bg-red-200 text-red-800' : 'bg-slate-200 text-slate-600'}`}>
                             {String.fromCharCode(65 + optIndex)}
                           </span>
                           <span className="flex-1 leading-snug">{opt}</span>
                           {icon && <div>{icon}</div>}
                         </div>
                       )
                    })}
                  </div>
                  
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-5 rounded-r-xl text-sm md:text-base text-blue-900 leading-relaxed">
                    <strong className="block mb-1 text-blue-800">📘 Explicación:</strong> 
                    {q.explicacion}
                  </div>
               </div>
             )
          })}
        </div>
        
        <div className="mt-8 mb-12 w-full max-w-4xl">
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setCurrentView('menu');
            }} 
            className="w-full bg-[#50287D] hover:bg-[#3f1f63] text-white font-bold py-4 rounded-xl transition-all shadow-md flex justify-center items-center gap-2 text-lg"
          >
            <Home className="w-6 h-6" /> Terminar Revisión y Volver al Panel
          </button>
        </div>
      </div>
    );
  }

  // VISTA 5: PANTALLA DEL TEST EN CURSO
  const currentQ = currentQuestions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex) / currentQuestions.length) * 100;
  const isCurrentFav = favoriteQuestions.includes(currentQ.id);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl flex flex-wrap gap-4 justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center gap-2 text-[#50287D] font-bold">
          <BookOpen className="w-5 h-5" /> Tests Oposiciones 
          {isOfficialMode && <span className="text-white font-bold text-xs ml-2 bg-gradient-to-r from-[#50287D] to-[#7b3ebf] px-3 py-1 rounded-full shadow-sm">OFICIAL</span>}
          {testTypeInfo === 'failed' && <span className="text-red-500 font-bold text-xs ml-2 bg-red-100 px-2 py-0.5 rounded-full">REPASO FALLOS</span>}
          {testTypeInfo === 'favorites' && <span className="text-amber-600 font-bold text-xs ml-2 bg-amber-100 px-2 py-0.5 rounded-full">FAVORITAS</span>}
          {!isReviewMode && !isOfficialMode && selectedBlock !== 'Todos' && <span className="text-blue-600 font-bold text-xs ml-2 bg-blue-100 px-2 py-0.5 rounded-full">{selectedBlock}</span>}
        </div>
        
        <div className={`flex items-center gap-2 font-mono font-bold px-3 py-1.5 rounded-lg border-2 ${timeLeft < 300 ? 'border-red-400 bg-red-50 text-red-600 animate-pulse' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
          <Clock className="w-4 h-4" />
          {formatTime(timeLeft)}
        </div>

        <button
          onClick={() => {
            if (window.confirm("¿Seguro que quieres salir? Se perderá este progreso.")) {
              setCurrentView('menu');
            }
          }}
          className="text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1 text-sm font-semibold"
        >
          <XCircle className="w-4 h-4" /> Abandonar
        </button>
      </div>

      <div className="w-full max-w-4xl mb-6">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs md:text-sm font-bold text-[#50287D] uppercase tracking-wider bg-purple-100 px-3 py-1 rounded-full">{currentQ.bloque}</span>
          <span className="text-sm font-bold text-slate-600 bg-slate-200 px-3 py-1 rounded-full">{currentQuestionIndex + 1} / {currentQuestions.length}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3 shadow-inner overflow-hidden">
          <div className="bg-[#50287D] h-3 rounded-full transition-all duration-500 ease-out relative" style={{ width: `${progressPercentage}%` }}></div>
        </div>
      </div>

      <div className={`bg-white w-full max-w-4xl rounded-2xl shadow-md border ${isCurrentFav ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-100'} p-6 md:p-8 mb-6 relative transition-all`}>
        
        <button 
          onClick={() => toggleFavorite(currentQ.id)}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 transition-colors"
          title={isCurrentFav ? "Quitar de favoritas" : "Marcar como dudosa/favorita"}
        >
          <Star className={`w-7 h-7 transition-colors ${isCurrentFav ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>

        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 leading-relaxed pr-12">
          {currentQ.pregunta}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-fr">
          {currentQ.opciones.map((opcion, index) => {
            let buttonClasses = "w-full h-full text-left p-4 md:p-5 rounded-xl border-2 transition-all duration-200 flex items-start group ";
            let icon = null;
            
            if (isOfficialMode) {
              if (userAnswers[currentQuestionIndex] === index) {
                buttonClasses += "border-[#50287D] bg-purple-50 text-[#50287D] shadow-sm font-bold ring-2 ring-purple-200";
                icon = <CheckCircle2 className="text-[#50287D] w-6 h-6 shrink-0 ml-auto animate-in zoom-in duration-300" />;
              } else {
                buttonClasses += "border-slate-200 hover:border-purple-300 hover:bg-slate-50 text-slate-700 cursor-pointer font-medium";
              }
            } else {
              if (!showExplanation) {
                buttonClasses += "border-slate-200 hover:border-[#50287D] hover:bg-purple-50 text-slate-700 cursor-pointer font-medium";
              } else {
                if (index === currentQ.correcta) {
                  buttonClasses += "border-green-500 bg-green-50 text-green-800 shadow-sm font-bold ring-2 ring-green-200";
                  icon = <CheckCircle2 className="text-green-600 w-6 h-6 shrink-0 ml-auto animate-in zoom-in duration-300" />;
                } else if (index === userAnswers[currentQuestionIndex]) {
                  buttonClasses += "border-red-500 bg-red-50 text-red-800 shadow-sm font-bold";
                  icon = <XCircle className="text-red-500 w-6 h-6 shrink-0 ml-auto animate-in zoom-in duration-300" />;
                } else {
                  buttonClasses += "border-slate-100 bg-slate-50 text-slate-400 opacity-50 cursor-not-allowed";
                }
              }
            }
            
            return (
              <button key={index} onClick={() => handleOptionClick(index)} disabled={!isOfficialMode && showExplanation} className={buttonClasses}>
                <div className="flex items-start gap-3 w-full">
                  {(!showExplanation || isOfficialMode) && (
                     <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-sm mt-0.5 transition-colors ${isOfficialMode && userAnswers[currentQuestionIndex] === index ? 'bg-[#50287D] text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-[#50287D] group-hover:text-white'}`}>
                       {String.fromCharCode(65 + index)}
                     </span>
                  )}
                  <span className="text-sm sm:text-base leading-snug flex-1">{opcion}</span>
                  {icon && <div className="shrink-0 ml-2">{icon}</div>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!isOfficialMode && showExplanation && (
        <div className="w-full max-w-4xl animate-in slide-in-from-bottom-4 fade-in duration-500 mb-6">
          <div className={`p-6 rounded-2xl border-l-4 shadow-sm flex gap-4 ${userAnswers[currentQuestionIndex] === currentQ.correcta ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
            <div className="mt-1">
               {userAnswers[currentQuestionIndex] === currentQ.correcta ? <CheckCircle2 className="w-8 h-8 text-green-600" /> : <XCircle className="w-8 h-8 text-red-500" />}
            </div>
            <div>
              <h3 className={`font-black text-lg mb-2 ${userAnswers[currentQuestionIndex] === currentQ.correcta ? 'text-green-800' : 'text-red-800'}`}>
                {userAnswers[currentQuestionIndex] === currentQ.correcta ? '¡Respuesta Correcta!' : 'Respuesta Incorrecta'}
              </h3>
              <p className="text-slate-700 leading-relaxed text-md">{currentQ.explicacion}</p>
            </div>
          </div>
        </div>
      )}

      {(isOfficialMode || showExplanation) && (
        <div className="w-full max-w-4xl flex justify-end mb-6">
          <button 
            onClick={handleNext} 
            disabled={isSaving} 
            className="w-full md:w-auto bg-[#50287D] hover:bg-[#3f1f63] text-white font-bold py-4 px-10 rounded-xl transition-all shadow-lg flex justify-center items-center gap-2 text-lg"
          >
            {isSaving ? <><Loader2 className="w-6 h-6 animate-spin" /> Guardando...</> : (
              currentQuestionIndex < currentQuestions.length - 1 ? (
                userAnswers[currentQuestionIndex] !== null && userAnswers[currentQuestionIndex] !== undefined
                  ? <><span className="hidden md:inline">Siguiente Pregunta</span><span className="md:hidden">Siguiente</span> <ArrowRight className="w-6 h-6" /></> 
                  : <><span className="hidden md:inline">Dejar en blanco y Siguiente</span><span className="md:hidden">Pasar</span> <ArrowRight className="w-6 h-6" /></>
              ) : <>Finalizar Examen <Award className="w-6 h-6" /></>
            )}
          </button>
        </div>
      )}
    </div>
  );
}