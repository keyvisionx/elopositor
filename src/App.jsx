import React, { useState, useEffect } from 'react';
import { 
  Check, CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Award, 
  History, Home as HomeIcon, BarChart3, Cloud, Loader2, UserCircle, LogOut, Lock, Mail, Train, Target, Clock, Filter, ClipboardList, KeyRound, ExternalLink, FileText, Globe, BookMarked, Star, Trash2, RefreshCw, Smartphone, CreditCard
} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import { App as CapacitorApp } from '@capacitor/app';
import { AdMob } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';

// ── Publicidad (solo usuarios free, solo en Android/iOS) ──
// Pon aquí los IDs de TU cuenta de AdMob y AD_IS_TESTING = false en producción.
const AD_INTERSTITIAL_ID = 'ca-app-pub-4486272812500475/4534138692'; // Bloque "Tras test" de AdMob
const AD_IS_TESTING = false;
const AD_INTERSTITIAL_EVERY = 3; // anuncio tras cada 3 tests terminados
// false = app gratuita con anuncios (sin paywall). Poner true al activar el cobro del premium.
const PREMIUM_ENABLED = false;

import {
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
  collection, addDoc, onSnapshot,
  doc, setDoc, arrayUnion, arrayRemove, getDocs, deleteDoc, getDoc, increment
} from 'firebase/firestore';
import { REVIEW_DAYS, REVIEW_GRADUATE_STEP, DAY_MS, dueFailedIds, weekKey } from './utils/study';
import StudyPlanCard from './components/StudyPlanCard';

import { auth, db } from './firebase';

// IMPORTACIONES LOCALES (ESPECÍFICAS DE APP)
import Paywall from './Paywall';
import ProfileView from './views/ProfileView';

// IMPORTACIONES DESDE SHARED (COMPONENTES Y LÓGICA COMÚN)
import AvisoLegal from '../shared/AvisoLegal';
import Privacidad from '../shared/Privacidad';
import Terminos from '../shared/Terminos';
import Soporte from '../shared/Soporte';
import HomePage from '../shared/Home';
import allQuestionsData from './preguntas.json';
import preguntasLogirail from './preguntas_logirail.json';
import preguntasAdif from './preguntas_adif.json';
import preguntasAdifMando from './preguntas_adif_mando.json';
import preguntasAdminEstado from './preguntas_administrativo_estado.json';
import preguntasIcsTcae from './preguntas_ics_tcae.json';
import preguntasPsicotecnicos from './psicotecnicos.json';
import ConvocatoriaSelector from '../shared/ConvocatoriaSelector';
import AdifSelector from '../shared/AdifSelector';
import { PUESTOS_SANIDAD } from '../shared/puestosSanidad';
import { globalStyles } from '../shared/constants-styles';
import { TEST_LENGTH, TEST_DURATION_SECONDS, RENFE_EXAM_DATE, formatTime } from '../shared/constants';
import { shuffleArray, formatDate, calculateBlockStats } from '../shared/utils/testHelpers';
import { OpoModal } from '../shared/components/OpoModal';
import { BottomNav } from '../shared/components/BottomNav';
// import { GuidedTour } from '../shared/components/GuidedTour';
import { OnboardingModal } from '../shared/components/OnboardingModal';
import { LoginView } from '../shared/views/LoginView';
import { MenuView } from '../shared/views/MenuView';
import TestView from '../shared/views/TestView';
import ResultsView from '../shared/views/ResultsView';
import FlashcardView from '../shared/views/FlashcardView';
import ReviewView from '../shared/views/ReviewView';
import HistoryView from '../shared/views/HistoryView';
import { ProgressionView } from '../shared/views/ProgressionView';
import { LevelView } from '../shared/views/LevelView';
import { LevelSelector } from '../shared/views/LevelSelector';
import { calculateTestXP, getStreakXPBonus, calculateLevelFromXP, BADGES, generateGameLevels, getCurrentLevel, getUnlockedLevels } from '../shared/constants-gamification';

const pageVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2 } }
};


// Recursos y temario por oposición. Enlaces de terceros marcados como tal.
const RESOURCE_GROUPS = [
  {
    title: 'Renfe · OPE Operador Comercial',
    note: 'Las bases y los plazos están en el portal de empleo de Renfe. Confírmalos allí.',
    links: [
      { href: 'https://empleo.renfe.com/COM/go/Comercio/8736102/', icon: 'train', bg: 'rgba(121,134,203,0.12)', title: 'Portal de empleo de Renfe', desc: 'Bases de la convocatoria, plazos y requisitos (web de Renfe).' },
      { href: 'https://www.boe.es/', icon: 'globe', bg: 'rgba(255,179,0,0.1)', title: 'BOE — Boletín Oficial del Estado', desc: 'Buscador de normativa y de convocatorias publicadas.' },
      { href: 'https://core.opentext.eu/pdfjs/web/viewer.html?shortLink=2a64b3189a8560b5be9f180fa05af5e8adfeb673041b62fb', icon: 'file', bg: 'rgba(248,113,113,0.12)', title: 'Temario de referencia (PDF externo)', desc: 'Se abre desde un visor de terceros. El Opositor no lo ha elaborado: compáralo con las bases.' },
      { href: 'https://blog.comoserferroviario.es/2026/02/19/oep-renfe-2026-operador-comercial-convocatoria.html', icon: 'globe', bg: 'rgba(134,239,172,0.1)', title: 'Artículo de Cómo ser Ferroviario', desc: 'Información de un tercero sobre la convocatoria 2026.' },
    ],
  },
  {
    title: 'LogiRAIL',
    note: 'La convocatoria se tramita en la web de LogiRAIL. Confirma plazos y requisitos allí.',
    links: [
      { href: 'https://web.icam.es/logirail-convoca-201-plazas-indefinidas-con-oportunidades-para-titulados-en-derecho/', icon: 'globe', bg: 'rgba(134,239,172,0.1)', title: 'Artículo sobre la convocatoria de 201 plazas', desc: 'Información de un tercero. Revisa la web de LogiRAIL para las bases.' },
    ],
  },
  {
    title: 'ADIF',
    note: 'Anuncios publicados en el BOE el 14/07/2026. Los plazos pueden haber cerrado: compruébalos.',
    links: [
      { href: 'https://boe.es/boe/dias/2026/07/14/pdfs/BOE-B-2026-24123.pdf', icon: 'file', bg: 'rgba(248,113,113,0.12)', title: 'BOE: Personal Operativo, Mando Intermedio y Cuadro, y Técnico', desc: 'Anuncio oficial del BOE (BOE-B-2026-24123).' },
      { href: 'https://boe.es/boe/dias/2026/07/14/pdfs/BOE-B-2026-24124.pdf', icon: 'file', bg: 'rgba(248,113,113,0.12)', title: 'BOE: categoría Técnico', desc: 'Anuncio oficial del BOE (BOE-B-2026-24124).' },
      { href: 'https://www.adif.es/', icon: 'globe', bg: 'rgba(255,179,0,0.1)', title: 'Web de ADIF', desc: 'Bases y convocatorias actuales.' },
    ],
  },
];

const RESOURCE_ICONS = { train: Train, globe: Globe, file: FileText };

// Abre el enlace en el navegador de la app en el móvil
const openExternal = (e, href) => {
  if (Capacitor.isNativePlatform()) {
    e.preventDefault();
    Browser.open({ url: href }).catch(() => {});
  }
};

export default function App() {
  // ==================== ESTADOS DE APLICACIÓN ====================
  const [currentView, setCurrentView] = useState('home');
  
  // Estados de Autenticación y Premium
  const [user, setUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  // Acceso a contenido: todos mientras PREMIUM_ENABLED sea false. Los anuncios siguen usando isPremium.
  const hasAccess = !PREMIUM_ENABLED || isPremium;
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
  // Programación del repaso espaciado: { [idPregunta]: { step, next } }
  const [failedReview, setFailedReview] = useState({});
  const [favoriteQuestions, setFavoriteQuestions] = useState([]); 
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false); 

  // ESTADO DEL BANCO DE PREGUNTAS - Validación de datos
  const getQuestionsBank = () => {
    const banks = {
      'logirail': preguntasLogirail,
      'adif': preguntasAdif,
      'adif-mando': preguntasAdifMando,
      'admin-estado': preguntasAdminEstado,
      'sanidad-cataluna-tcae': preguntasIcsTcae,
    };
    const bank = banks[convocatoria] || allQuestionsData;
    return Array.isArray(bank) ? bank : [];
  };
  const allQuestions = getQuestionsBank();
  const isAdifPuesto = convocatoria === 'adif' || convocatoria === 'adif-mando';
  const isAdminEstado = convocatoria === 'admin-estado';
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
  const [streak, setStreak] = useState(() => {
    try {
      const stored = localStorage.getItem('opo_streak');
      const parsed = parseInt(stored || '0', 10);
      return isNaN(parsed) ? 0 : parsed;
    } catch (e) {
      return 0;
    }
  });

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

  // Gamificación
  const [totalXp, setTotalXp] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [gameLevels, setGameLevels] = useState([]);
  const [userGameLevel, setUserGameLevel] = useState(1);
  const [completedGameLevels, setCompletedGameLevels] = useState(0);

  // PWA install prompt
  const [pwaInstallEvent, setPwaInstallEvent] = useState(null);

  // Toast de racha
  const [streakToast, setStreakToast] = useState(null); // { days: N }

  // Notificaciones de estudio
  const [notifPermission, setNotifPermission] = useState(() => {
    try { return Notification.permission; } catch(e) { return 'default'; }
  });

  const availableBlocks = React.useMemo(() => ['Todos', ...new Set(allQuestions.map(q => q.bloque))].filter(Boolean).sort(), [allQuestions]);

  // Estadísticas por convocatoria: cada banco tiene IDs y bloques propios (no se solapan).
  // Los tests nuevos guardan `convocatoria`; los antiguos se asignan por sus bloques.
  const scopedStats = React.useMemo(() => {
    const bankIds = new Set(allQuestions.map(q => q.id));
    const bankBlocks = new Set(allQuestions.map(q => q.bloque));
    const belongs = (rec) => {
      if (rec.convocatoria) return rec.convocatoria === convocatoria;
      const keys = Object.keys(rec.blockStats || {});
      return keys.length > 0 && keys.every(k => bankBlocks.has(k));
    };
    return {
      history: testHistory.filter(belongs),
      failed: failedQuestions.filter(id => bankIds.has(id)),
      favorites: favoriteQuestions.filter(id => bankIds.has(id)),
      doubts: doubtQuestions.filter(id => bankIds.has(id)),
    };
  }, [testHistory, failedQuestions, favoriteQuestions, doubtQuestions, allQuestions, convocatoria]);
  const scopedHistory = scopedStats.history;
  const scopedFailed = scopedStats.failed;
  const scopedFavorites = scopedStats.favorites;
  const scopedDoubts = scopedStats.doubts;

  // ==================== SISTEMA DE MODALES ====================
  const [modal, setModal] = React.useState(null);
  const modalRef = React.useRef(null);
  const currentQuestionsRef = React.useRef([]);
  useEffect(() => { modalRef.current = modal; }, [modal]);
  // Mi Perfil: al entrar se vuelven a cargar los datos del usuario
  useEffect(() => {
    if (currentView !== 'profile' || !user?.uid) return;
    getDoc(doc(db, 'users', user.uid))
      .then(snap => { if (snap.exists()) setUserProfileData(snap.data()); })
      .catch(() => {});
  }, [currentView, user?.uid]);
  useEffect(() => { currentQuestionsRef.current = currentQuestions; }, [currentQuestions]);

  const showAlert = (title, message, icon = 'info') =>
    new Promise(resolve => setModal({ type:'alert', title, message, icon,
      onConfirm: () => { setModal(null); resolve(); } }));

  const showConfirm = (title, message, icon = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar') =>
    new Promise(resolve => setModal({ type:'confirm', title, message, icon, confirmText, cancelText,
      onConfirm: () => { setModal(null); resolve(true); },
      onCancel:  () => { setModal(null); resolve(false); } }));

  const validatePassword = (pwd) => {
    if (!pwd || pwd.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (!/[A-Z]/.test(pwd)) return 'Debe contener al menos 1 mayúscula.';
    if (!/[0-9]/.test(pwd)) return 'Debe contener al menos 1 número.';
    return null;
  };

  const initializeGameLevels = (convId) => {
    const banks = {
      'logirail': preguntasLogirail,
      'adif': preguntasAdif,
      'adif-mando': preguntasAdifMando,
      'admin-estado': preguntasAdminEstado,
      'sanidad-cataluna-tcae': preguntasIcsTcae,
    };
    const bank = banks[convId] || allQuestionsData;
    const questionsCount = (Array.isArray(bank) && bank.length > 0) ? bank.length : 100;
    const levels = generateGameLevels(Math.max(questionsCount, 50));
    setGameLevels(levels);
    setUserGameLevel(1);
    setCompletedGameLevels(0);
  };

  useEffect(() => {
    if (convocatoria && gameLevels.length === 0) {
      initializeGameLevels(convocatoria);
    }
  }, [convocatoria, gameLevels.length]);

  const startLevelTest = () => {
    if (!gameLevels.length) return;
    const level = getCurrentLevel(userGameLevel, gameLevels);
    if (!level) return;

    updateStreak();
    // Filtrar preguntas por bloque si no es "Todos"
    let levelQuestions = allQuestions;
    if (selectedBlock !== 'Todos') {
      levelQuestions = allQuestions.filter(q => q.bloque === selectedBlock);
    }

    if (levelQuestions.length === 0) {
      showAlert('Sin preguntas', 'No hay preguntas disponibles para este bloque.', 'info');
      return;
    }

    // Asegurar mínimo 10 preguntas y máximo el questionCount del nivel
    const questionsToPick = Math.max(10, Math.min(levelQuestions.length, level.questionCount));
    const shuffled = shuffleArray(levelQuestions);
    let selected = shuffled.slice(0, questionsToPick);

    // Mezclar opciones de cada pregunta
    selected = selected.map(q => {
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
    setTestTypeInfo('level');
    setCurrentQuestions(selected);
    setCurrentQuestionIndex(0);
    setTestResult({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });
    setShowExplanation(false);
    setTimeLeft(level.timeLimit * 60);
    setUserAnswers(new Array(questionsToPick).fill(null));
    setCurrentView('test');
  };

  const checkAndUnlockBadges = async (newTotalXp, testResult, allHistoryTests) => {
    const newUnlockedBadges = [...unlockedBadges];
    const perfectScores = allHistoryTests.filter(t => t.percentage === 100).length;
    const avgScore = allHistoryTests.length > 0 ? Math.round(allHistoryTests.reduce((acc, curr) => acc + curr.percentage, 0) / allHistoryTests.length) : 0;
    const currentLevel = calculateLevelFromXP(newTotalXp);

    const badgesToCheck = [
      { id: 'primer_paso', check: () => allHistoryTests.length >= 1 },
      { id: 'estudiante_dedicado', check: () => allHistoryTests.length >= 10 },
      { id: 'aspirante_serio', check: () => allHistoryTests.length >= 50 },
      { id: 'maestro_simulador', check: () => allHistoryTests.length >= 200 },
      { id: 'racha_iniciada', check: () => streak >= 3 },
      { id: 'racha_semana', check: () => streak >= 7 },
      { id: 'racha_mes', check: () => streak >= 30 },
      { id: 'racha_leyenda', check: () => streak >= 100 },
      { id: 'primer_100', check: () => perfectScores >= 1 },
      { id: 'cinco_100', check: () => perfectScores >= 5 },
      { id: 'diez_100', check: () => perfectScores >= 10 },
      { id: 'promedio_50', check: () => avgScore >= 50 },
      { id: 'promedio_70', check: () => avgScore >= 70 },
      { id: 'promedio_85', check: () => avgScore >= 85 },
      { id: 'nivel_10', check: () => currentLevel >= 10 },
      { id: 'nivel_25', check: () => currentLevel >= 25 },
      { id: 'nivel_50', check: () => currentLevel >= 50 },
    ];

    let badgesUnlockedThisSession = [];
    for (const badge of badgesToCheck) {
      if (!newUnlockedBadges.includes(badge.id) && badge.check()) {
        newUnlockedBadges.push(badge.id);
        badgesUnlockedThisSession.push(badge.id);
      }
    }

    if (user && newUnlockedBadges.length > unlockedBadges.length) {
      const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
      await setDoc(progressRef, { unlockedBadges: newUnlockedBadges }, { merge: true }).catch(error => {
        logError('Update unlocked badges', error);
      });
    }

    setUnlockedBadges(newUnlockedBadges);
    return badgesUnlockedThisSession;
  };

  const sanitizeString = (str, maxLength = 100) => {
    if (!str) return '';
    return String(str).trim().slice(0, maxLength).replace(/[<>\"']/g, '');
  };

  const validateProfileData = (profile) => {
    const errors = [];
    if (profile.nombre && profile.nombre.length > 100) errors.push('El nombre es muy largo (máximo 100 caracteres).');
    if (!Array.isArray(profile.oposiciones)) errors.push('Formato inválido en oposiciones.');
    if (profile.oposiciones.length > 10) errors.push('Demasiadas oposiciones seleccionadas.');
    if (profile.tiempoExamen && profile.tiempoExamen.length > 50) errors.push('Tiempo de examen inválido.');
    if (profile.horasEstudio && profile.horasEstudio.length > 50) errors.push('Horas de estudio inválido.');
    return errors.length > 0 ? errors[0] : null;
  };

  const logError = (context, error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error(`[${context}]`, error);
    } else {
      const errorData = {
        context,
        message: error?.message || String(error),
        code: error?.code || 'unknown',
        timestamp: new Date().toISOString(),
        userEmail: user?.email || 'anonymous',
      };
      try {
        addDoc(collection(db, 'errorLogs'), errorData).catch(() => {});
      } catch (e) {}
    }
  };

  // ==================== EFECTOS ====================
      // ==========================================
  // INICIALIZACIÓN DE ADMOB (Motor)
  // ==========================================

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const initAdMob = async () => {
      try {
        await AdMob.initialize({
          requestTrackingAuthorization: true,
          initializeForTesting: AD_IS_TESTING
        });
        setAdMobReady(true);
      } catch (error) {
        logError('AdMob initialization', error);
      }
    };
    initAdMob();
  }, []);

 // ==========================================
  // GESTOR DE BANNER ADMOB (SIMPLE Y DIRECTO)
  // ==========================================
  // PUBLICIDAD DESACTIVADA
  /*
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
  position: BannerAdPosition.BOTTOM_CENTER,
  margin: 0,
  isTesting: true
});
      } catch (error) { }
    };

    manageBanner();
  }, [currentView, isPremium, adMobReady, showSearch]);
  */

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
          // Cargar nivel del juego
          if (data.gameLevel) setUserGameLevel(data.gameLevel);
          if (data.completedGameLevels !== undefined) setCompletedGameLevels(data.completedGameLevels);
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
            setCurrentView(hasAccess ? 'selector' : 'paywall');
          }
        } else {
          setIsPremium(false);
          setCurrentView(hasAccess ? 'selector' : 'paywall');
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

  // Mostrar onboarding según la vista
  // En paywall: OnboardingModal (si no ha visto opo_onboarding_modal_done)
  // En selector: GuidedTour (si no ha visto opo_guided_tour_done)
  useEffect(() => {
    if (!user) return;

    if (currentView === 'paywall') {
      const hasSeenModal = localStorage.getItem('opo_onboarding_modal_done');
      if (!hasSeenModal && !showOnboarding) {
        setShowOnboarding(true);
        setOnboardingStep(0);
      }
    } else if (currentView === 'selector') {
      const hasSeenTour = localStorage.getItem('opo_guided_tour_done');
      if (!hasSeenTour && !showOnboarding) {
        setShowOnboarding(true);
        setOnboardingStep(0);
      }
    }
  }, [user, currentView]);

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
        setFailedReview(data.review || {});
        if (data.failedIds) setFailedQuestions(data.failedIds);
        else setFailedQuestions([]);

        if (data.favoriteIds) setFavoriteQuestions(data.favoriteIds);
        else setFavoriteQuestions([]);

        if (data.doubtIds) setDoubtQuestions(data.doubtIds);
        else setDoubtQuestions([]);

        if (data.totalXp !== undefined) setTotalXp(data.totalXp);
        else setTotalXp(0);

        if (data.unlockedBadges) setUnlockedBadges(data.unlockedBadges);
        else setUnlockedBadges([]);
      } else {
        setFailedQuestions([]);
        setFavoriteQuestions([]);
        setTotalXp(0);
        setUnlockedBadges([]);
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

  // Guardar currentQuestions en localStorage para que esté disponible en ReviewView
  useEffect(() => {
    if (currentQuestions && currentQuestions.length > 0) {
      try {
        localStorage.setItem('currentTestQuestions', JSON.stringify(currentQuestions));
      } catch (e) {
      }
    }
  }, [currentQuestions]);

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
          setCurrentView(hasAccess ? 'selector' : 'paywall');
        }
        // ----------------------------------------------

      } catch (error) {
        if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
          setAuthError('Email o contraseña incorrectos.');
        }
        else setAuthError('Error de conexión. Inténtalo de nuevo.');
      } finally {
        setIsAuthenticating(false);
      }
      return;
    }

    // ── Registro paso 2: crear cuenta con perfil ───────────────────────────
    const pwdError = validatePassword(password);
    if (pwdError) {
      setAuthError(pwdError);
      return;
    }
    const profileError = validateProfileData(registerProfile);
    if (profileError) {
      setAuthError(profileError);
      return;
    }
    setIsAuthenticating(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        isPremium: false,
        createdAt: new Date().toISOString(),
        nombre: sanitizeString(registerProfile.nombre),
        oposiciones: Array.isArray(registerProfile.oposiciones) ? registerProfile.oposiciones.map(o => sanitizeString(o)) : [],
        tiempoExamen: sanitizeString(registerProfile.tiempoExamen),
        horasEstudio: sanitizeString(registerProfile.horasEstudio),
      });
      await sendEmailVerification(userCredential.user);
      setPendingVerification(true);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') setAuthError('Ya existe una cuenta con este correo.');
      else if (error.code === 'auth/weak-password') setAuthError('La contraseña es demasiado débil. Debe tener mayúscula y número.');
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

  // Cambio de contraseña seguro: se envía un enlace al correo de la cuenta.
  // La contraseña solo se cambia desde ese enlace, nunca desde la app.
  const handleSendPasswordLink = async () => {
    setPasswordMessage({ type: '', text: '' });
    const providers = (user?.providerData || []).map(p => p.providerId);
    if (!user?.email || !providers.includes('password')) {
      setPasswordMessage({ type: 'error', text: 'Esta cuenta no usa contraseña. Gestiónala desde tu proveedor de inicio de sesión.' });
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setPasswordMessage({ type: 'success', text: 'Te hemos enviado un enlace a tu correo. Ábrelo para crear la nueva contraseña.' });
    } catch (error) {
      setPasswordMessage({ type: 'error', text: 'No se pudo enviar el enlace. Inténtalo de nuevo en unos minutos.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      setPasswordMessage({ type: 'error', text: pwdError });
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
  const handlePaymentSuccess = async (maxRetries = 3) => {
    if (!user) return;

    const attemptActivatePremium = async (retryCount = 0) => {
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, { isPremium: true }, { merge: true });
        setIsPremium(true);
        setCurrentView('selector');
        showAlert('¡Bienvenido a Premium!', 'Pago activado correctamente. ¡A por tu plaza!', 'success');
        return true;
      } catch (error) {
        logError(`Payment activation retry ${retryCount + 1}/${maxRetries}`, error);

        if (retryCount < maxRetries - 1) {
          const delayMs = Math.pow(2, retryCount) * 1000;
          await new Promise(resolve => setTimeout(resolve, delayMs));
          return attemptActivatePremium(retryCount + 1);
        }

        showAlert(
          'Error al activar Premium',
          'No pudimos procesar tu pago. Por favor:\n1. Intenta nuevamente\n2. Si persiste, contacta soporte con tu ID de pago',
          'error'
        );

        try {
          const userRef = doc(db, 'users', user.uid);
          await setDoc(userRef, {
            paymentFailedLog: new Date().toISOString(),
            paymentRetryCount: retryCount + 1
          }, { merge: true });
        } catch (auditError) {
          logError('Payment audit log', auditError);
        }

        return false;
      }
    };

    await attemptActivatePremium();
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
      logError('Toggle favorite', error);
      showAlert('Error', 'No se pudo guardar tu favorita. Intenta de nuevo.', 'error');
    }
  };

  const prepareAndStartTest = (sourceQuestions, mode) => {
    const isOfficial = mode === 'official';
    const isReview = mode === 'failed';
    const isFavorites = mode === 'favorites';
    const isDoubts = mode === 'doubts';
    const isLevel = mode === 'level';

    // Las listas guardadas (falladas, favoritas, dudosas) no se filtran por tema
    let filteredQuestions = sourceQuestions;
    if (!isReview && !isOfficial && !isFavorites && !isDoubts && !isLevel && selectedBlock !== 'Todos') {
      filteredQuestions = sourceQuestions.filter(q => q.bloque === selectedBlock);
    }

    if (filteredQuestions.length === 0) {
      showAlert('Sin preguntas', 'No hay preguntas disponibles para este modo o bloque seleccionado.', 'info');
      return;
    }

    const testLength = isOfficial ? (isAdminEstado ? 70 : convocatoria === 'logirail' ? 20 : isAdifPuesto ? 30 : 60) : TEST_LENGTH;
    const duration = isOfficial ? (isAdminEstado ? 100 * 60 : 90 * 60) : TEST_DURATION_SECONDS;

    const questionsToPick = Math.min(filteredQuestions.length, testLength);
    let selected;
    if (isOfficial && isAdminEstado) {
      // Formato del examen: 40 preguntas de los bloques I a V y 30 de ofimática (bloque VI)
      const ofimatica = shuffleArray(filteredQuestions.filter(q => q.bloque.startsWith('VI.')));
      const resto = shuffleArray(filteredQuestions.filter(q => !q.bloque.startsWith('VI.')));
      selected = shuffleArray([...resto.slice(0, 40), ...ofimatica.slice(0, 30)]);
    } else {
      selected = shuffleArray(filteredQuestions).slice(0, questionsToPick);
    }
    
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
    if (!hasAccess) { setCurrentView('paywall'); return; }
    updateStreak();
    const minQ = isAdminEstado ? 70 : convocatoria === 'logirail' ? 20 : isAdifPuesto ? 30 : 60;
    if (!allQuestions || allQuestions.length < minQ) { showAlert('Banco insuficiente', `Se necesitan al menos ${minQ} preguntas para el simulacro.`, 'error'); return; }
    prepareAndStartTest(allQuestions, 'official');
  };

  const startNewTest = () => {
    if (!allQuestions || allQuestions.length === 0) return;
    updateStreak();
    prepareAndStartTest(allQuestions, 'random');
  };

  const startFailedTest = () => {
    if (failedQuestions.length === 0) return;
    // Solo las preguntas que toca repasar hoy (repaso espaciado)
    const dueIds = dueFailedIds(failedQuestions, failedReview);
    if (dueIds.length === 0) {
      showAlert('Sin repasos para hoy', 'Tus falladas están programadas para repasar más adelante. Vuelve mañana.');
      return;
    }
    updateStreak();
    const failedQuestionsData = allQuestions.filter(q => dueIds.includes(q.id));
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
    const storedStreak = localStorage.getItem('opo_streak');
    const currentStreak = isNaN(parseInt(storedStreak || '0', 10)) ? 0 : parseInt(storedStreak || '0', 10);
    if (lastDate === today) return;
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const newStreak = lastDate === yesterday.toDateString() ? currentStreak + 1 : 1;
    localStorage.setItem('opo_last_study', today);
    localStorage.setItem('opo_streak', String(newStreak));
    setStreak(newStreak);
    // Sincronizar racha con Firestore
    if (user) {
      setDoc(doc(db, 'users', user.uid), { streak: newStreak, lastStudyDate: today }, { merge: true }).catch(error => {
        logError('Sync streak', error);
      });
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
      logError('Notification permission request', e);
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
      }
    } catch (error) {
      logError('Toggle doubt', error);
      showAlert('Error', 'No se pudo guardar tu duda. Intenta de nuevo.', 'error');
    }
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
    if (!Array.isArray(preguntasPsicotecnicos) || preguntasPsicotecnicos.length === 0) {
      showAlert('No disponible', 'El banco de preguntas psicotécnicas no está disponible.', 'error');
      return;
    }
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
    const appUrl = 'https://play.google.com/store/apps/details?id=com.leo.elopositor';
    if (Capacitor.isNativePlatform()) {
      // Hoja nativa de Android: WhatsApp, Gmail, Drive, etc.
      try { await Share.share({ title: 'Mi resultado en El Opositor', text, url: appUrl, dialogTitle: 'Compartir resultado' }); } catch(e) {}
      return;
    }
    if (navigator.share) {
      try { await navigator.share({ title: 'Mi resultado OPE Renfe 2026', text, url: appUrl }); }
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

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setShowExplanation(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    if (isOfficialMode && convocatoria !== 'logirail' && !isAdifPuesto) rawScore = correct - (incorrect * 0.333);
    const finalScoreRaw = Math.max(0, rawScore);
    const percentage = Math.round((finalScoreRaw / actualTestLength) * 100);
    
    setTestResult({ correct, incorrect, blank, rawScore: finalScoreRaw, percentage });
    
    const timeLimit = isOfficialMode ? 90 * 60 : TEST_DURATION_SECONDS;
    const timeSpent = timeLimit - timeLeft; 
    
    let testTypeLabel = 'Test Aleatorio';
    if (testTypeInfo === 'official') testTypeLabel = 'Simulacro';
    else if (testTypeInfo === 'failed') testTypeLabel = 'Repaso Falladas';
    else if (testTypeInfo === 'favorites') testTypeLabel = 'Test Favoritas';
    else if (testTypeInfo === 'doubts') testTypeLabel = 'Repaso Dudosas';
    else if (testTypeInfo === 'flashcard') testTypeLabel = 'Modo Flashcard';
    else if (testTypeInfo === 'psico') testTypeLabel = 'Test Psicotécnico';
    else if (testTypeInfo === 'level') testTypeLabel = `Nivel ${userGameLevel}`;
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
      blockStats: blockStats,
      convocatoria: convocatoria || null
    };

    if (user) {
      try {
        const historyRef = collection(db, 'users', user.uid, 'history');
        await addDoc(historyRef, newRecord);

        const nowMs = Date.now();
        const newFailedIds = [];
        const resolvedFailedIds = [];
        const reviewPatch = {};
        currentQuestions.forEach((q, idx) => {
          const ans = userAnswers[idx];
          if (ans === null || ans === undefined) return;
          const inFailed = failedQuestions.includes(q.id);
          const prev = failedReview[q.id];
          if (ans === q.correcta) {
            // Solo cuenta como repaso si la pregunta ya toca repasarla
            if (inFailed && (!prev || (prev.next || 0) <= nowMs)) {
              const step = (prev?.step || 0) + 1;
              if (step >= REVIEW_GRADUATE_STEP) resolvedFailedIds.push(q.id);
              else reviewPatch[q.id] = { step, next: nowMs + REVIEW_DAYS[step] * DAY_MS };
            }
          } else {
            // Fallo: vuelve al nivel 0 y se repasa mañana
            reviewPatch[q.id] = { step: 0, next: nowMs + REVIEW_DAYS[0] * DAY_MS };
            if (!inFailed) newFailedIds.push(q.id);
          }
        });

        // Calcular XP ganado
        const xpEarned = calculateTestXP(testResult, testTypeInfo, timeSpent, timeLimit);
        const streakBonus = getStreakXPBonus(streak);
        const totalXpEarned = xpEarned + streakBonus;
        const newTotalXp = totalXp + totalXpEarned;

        // Obtener historial completo para validaciones de badges
        // Usamos el historial ya sincronizado (onSnapshot) en vez de leer toda la colección.
        // El registro recién guardado se quita por fecha para no contarlo dos veces.
        const allHistoryTests = [...testHistory.filter(r => r.date !== newRecord.date), newRecord];

        // Verificar badges desbloqueados
        await checkAndUnlockBadges(newTotalXp, testResult, allHistoryTests);

        // Desbloquear siguiente nivel si es un test de nivel y pasó
        if (testTypeInfo === 'level' && testResult.percentage >= 50 && userGameLevel < gameLevels.length) {
          const newUserLevel = userGameLevel + 1;
          const newCompletedLevels = completedGameLevels + 1;
          setUserGameLevel(newUserLevel);
          setCompletedGameLevels(newCompletedLevels);

          if (user) {
            await setDoc(doc(db, 'users', user.uid), {
              gameLevel: newUserLevel,
              completedGameLevels: newCompletedLevels
            }, { merge: true }).catch(error => {
              logError('Save game level', error);
            });
          }
        }

        // Guardar XP
        const progressRef = doc(db, 'users', user.uid, 'progress', 'data');
        await setDoc(progressRef, { totalXp: newTotalXp }, { merge: true }).catch(error => {
          logError('Save XP', error);
        });
        setTotalXp(newTotalXp);

        if (newFailedIds.length > 0) {
          await setDoc(progressRef, { failedIds: arrayUnion(...newFailedIds) }, { merge: true }).catch(error => {
            logError('Save new failed questions', error);
          });
        }
        if (resolvedFailedIds.length > 0) {
          await setDoc(progressRef, { failedIds: arrayRemove(...resolvedFailedIds) }, { merge: true }).catch(error => {
            logError('Remove resolved failed questions', error);
          });
        }
        if (Object.keys(reviewPatch).length > 0) {
          await setDoc(progressRef, { review: reviewPatch }, { merge: true }).catch(error => {
            logError('Save review schedule', error);
          });
          setFailedReview(prev => ({ ...prev, ...reviewPatch }));
        }

        // Liga semanal: solo se guarda el nombre de usuario (nunca el correo ni el nombre real)
        const weekId = weekKey();
        setDoc(doc(db, 'leaderboard', `${weekId}_${user.uid}`), {
          uid: user.uid,
          week: weekId,
          name: (userProfileData?.username || 'Anónimo').slice(0, 20),
          correct: increment(correct),
          tests: increment(1),
        }, { merge: true }).catch(error => {
          logError('Save leaderboard', error);
        });
      } catch (error) {
        logError('Finish test and save', error);
      }
    }
    
    setIsSaving(false);

    // ==========================================
    // GATILLO ADMOB: ANUNCIO INTERSTICIAL
    // ==========================================
    if (!isPremium && Capacitor.isNativePlatform()) {
      let showAd = false;
      try {
        const testsDone = (parseInt(localStorage.getItem('adTestCounter') || '0', 10) || 0) + 1;
        localStorage.setItem('adTestCounter', String(testsDone));
        showAd = testsDone % AD_INTERSTITIAL_EVERY === 0;
      } catch (e) { /* sin localStorage: no mostramos anuncio */ }
      if (showAd) {
        try {
          await AdMob.prepareInterstitial({ adId: AD_INTERSTITIAL_ID, isTesting: AD_IS_TESTING });
          await AdMob.showInterstitial();
        } catch (adError) {
          logError('AdMob interstitial ad', adError);
        }
      }
    }
    // ==========================================

    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  // Calculamos el espacio fijo de 65px al instante, sin esperar a AdMob
  const viewsWithMenu = ['selector', 'menu', 'history', 'profile', 'resources', 'results', 'review'];
const hasAdSpace = viewsWithMenu.includes(currentView) && !isPremium && !showSearch;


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
    .opo-screen { 
      min-height: 100vh; 
      background: #0f1429; 
      padding-top: var(--ad-banner-offset, 0px);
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
    return (
      <LoginView
        globalStyles={globalStyles}
        modal={modal}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        isLoginView={isLoginView}
        setIsLoginView={setIsLoginView}
        authError={authError}
        isAuthenticating={isAuthenticating}
        handleAuth={handleAuth}
        pendingVerification={pendingVerification}
        setPendingVerification={setPendingVerification}
        isForgotPassword={isForgotPassword}
        setIsForgotPassword={setIsForgotPassword}
        forgotEmail={forgotEmail}
        setForgotEmail={setForgotEmail}
        forgotMessage={forgotMessage}
        setForgotMessage={setForgotMessage}
        isSendingReset={isSendingReset}
        handleForgotPassword={handleForgotPassword}
        registerStep={registerStep}
        setRegisterStep={setRegisterStep}
        registerProfile={registerProfile}
        setRegisterProfile={setRegisterProfile}
        setCurrentView={setCurrentView}
      />
    );
  }

  // VISTA 0.5: PAYWALL
  if (currentView === 'selector') {
    // Búsqueda global: combina ambos bancos con etiqueta de origen
    const allQuestionsForSearch = [
      ...allQuestionsData.map(q => ({ ...q, _source: 'renfe' })),
      ...preguntasLogirail.map(q => ({ ...q, _source: 'logirail' })),
      ...preguntasAdif.map(q => ({ ...q, _source: 'adif' })),
      ...preguntasAdifMando.map(q => ({ ...q, _source: 'adif-mando' })),
    ];
    const selectorSearchResults = searchQuery.trim().length >= 2
      ? allQuestionsForSearch.filter(q =>
          q.pregunta.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (q.bloque && q.bloque.toLowerCase().includes(searchQuery.toLowerCase()))
        ).slice(0, 30)
      : [];

    const sourceLabel = { renfe: '🚂 Renfe', logirail: '🚃 LogiRAIL', adif: '🚉 ADIF', 'adif-mando': '🚉 ADIF (Mando y Cuadro)' };
    const sourceColor = { renfe: '#7C3AED', logirail: '#0284c7', adif: '#0d9488', 'adif-mando': '#0d9488' };

    return (
      <>
        <style>{globalStyles}</style>
      
<ConvocatoriaSelector
  planCard={<StudyPlanCard
    testHistory={scopedHistory}
    failedCount={failedQuestions.length}
    dueCount={dueFailedIds(failedQuestions, failedReview).length}
    userProfileData={userProfileData}
    convocatoria={convocatoria}
    onStartFailed={startFailedTest}
    onStartRandom={() => { if (allQuestions?.length) { updateStreak(); prepareAndStartTest(allQuestions, 'random'); } }}
  />}
  user={user}
  onSelect={(id) => { if (id === 'adif') { setCurrentView('adif-selector'); } else if (id === 'sanidad') { setCurrentView('sanidad-selector'); } else { setConvocatoria(id); initializeGameLevels(id); setCurrentView('menu'); } }}
  onGoToProfile={() => setCurrentView('profile')} nombre={userProfileData?.nombre} onGoToQuiz={() => setCurrentView(convocatoria ? 'level' : 'level-selector')}
  onLogout={handleLogout}
  isPremium={hasAccess}
/>
        <BottomNav
          currentView={currentView}
          showSearch={showSearch}
          onHome={() => setCurrentView('selector')}
          onSearch={() => setShowSearch(true)}
          onStats={() => convocatoria ? setCurrentView('level') : setCurrentView('level-selector')}
          onProfile={() => setCurrentView('profile')}
        />

        {/* GUIDED TOUR */}
        {/* <AnimatePresence>
          {showOnboarding && currentView === 'selector' && (
            <GuidedTour
              step={onboardingStep}
              totalSteps={5}
              onNext={() => {
                if (onboardingStep < 4) {
                  setOnboardingStep(s => s + 1);
                } else {
                  localStorage.setItem('opo_guided_tour_done', '1');
                  setShowOnboarding(false);
                }
              }}
              onSkip={() => {
                localStorage.setItem('opo_guided_tour_done', '1');
                setShowOnboarding(false);
              }}
              onClose={() => setShowOnboarding(false)}
            />
          )}
        </AnimatePresence> */}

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

  if (currentView === 'sanidad-selector') {
    return (
      <>
        <style>{globalStyles}</style>
        <AdifSelector
          user={user}
          puestos={PUESTOS_SANIDAD}
          marca="Sanidad"
          emojiMarca="🏥"
          onSelect={(puestoId) => { const convId = `sanidad-${puestoId}`; setConvocatoria(convId); initializeGameLevels(convId); setCurrentView('menu'); }}
          onBack={() => setCurrentView('selector')}
          onGoToProfile={() => setCurrentView('profile')}
          onLogout={handleLogout}
          nombre={userProfileData?.nombre}
          isPremium={hasAccess}
        />
      </>
    );
  }

  if (currentView === 'adif-selector') {
    return (
      <>
        <style>{globalStyles}</style>
        <AdifSelector
          user={user}
          onSelect={(puestoId) => { const convId = puestoId === 'comun' ? 'adif' : `adif-${puestoId}`; setConvocatoria(convId); initializeGameLevels(convId); setCurrentView('menu'); }}
          onBack={() => setCurrentView('selector')}
          onGoToProfile={() => setCurrentView('profile')}
          onLogout={handleLogout}
          nombre={userProfileData?.nombre}
          isPremium={hasAccess}
        />
        <BottomNav
          currentView={currentView}
          showSearch={showSearch}
          onHome={() => setCurrentView('selector')}
          onSearch={() => setShowSearch(true)}
          onStats={() => setCurrentView('level')}
          onProfile={() => setCurrentView('profile')}
        />
      </>
    );
  }

  if (currentView === 'paywall') {
    return (
      <>
      <Paywall user={user} onPaymentSuccess={handlePaymentSuccess} initialPlan={paywallDefaultPlan} onNavigate={(page) => setCurrentView(page)} onClose={() => {
          if (!localStorage.getItem('opo_onboarding_done')) {
            setShowOnboarding(true);
            setOnboardingStep(0);
          }
          setCurrentView('selector');
        }} />
        <OpoModal />
        {/* ONBOARDING MODAL EN PAYWALL */}
        <AnimatePresence>
          {showOnboarding && currentView === 'paywall' && (
            <OnboardingModal
              step={onboardingStep}
              totalSteps={5}
              onNext={() => {
                if (onboardingStep < 4) {
                  setOnboardingStep(s => s + 1);
                } else {
                  localStorage.setItem('opo_onboarding_modal_done', '1');
                  setShowOnboarding(false);
                }
              }}
              onSkip={() => {
                localStorage.setItem('opo_onboarding_modal_done', '1');
                setShowOnboarding(false);
              }}
              onClose={() => setShowOnboarding(false)}
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  // VISTA: SELECTOR DE CONVOCATORIA PARA MODO NIVELES
  if (currentView === 'level-selector') {
    return (
      <>
        <LevelSelector
          globalStyles={globalStyles}
          setCurrentView={setCurrentView}
          onSelectGameMode={(id) => {
            setConvocatoria(id);
            initializeGameLevels(id);
            setCurrentView('level');
          }}
        />
        <BottomNav
          currentView={currentView}
          showSearch={showSearch}
          onHome={() => setCurrentView('selector')}
          onSearch={() => setShowSearch(true)}
          onStats={() => setCurrentView('level-selector')}
          onProfile={() => setCurrentView('profile')}
        />
      </>
    );
  }

  // VISTA: NIVEL (Juego) - ANTES DE MENÚ
  if (currentView === 'level') {
    const currentLevel = getCurrentLevel(userGameLevel, gameLevels);
    return (
      <>
        <LevelView
          globalStyles={globalStyles}
          convocatoria={convocatoria}
          currentLevel={currentLevel}
          totalLevels={gameLevels.length}
          completedLevels={completedGameLevels}
          userLevel={userGameLevel}
          testHistory={scopedHistory}
          setCurrentView={setCurrentView}
          startLevel={startLevelTest}
          onGoBack={() => {
            setGameLevels([]);
            setConvocatoria(null);
            setCurrentView('level-selector');
          }}
        />
        <BottomNav
          currentView={currentView}
          showSearch={showSearch}
          onHome={() => setCurrentView('selector')}
          onSearch={() => setShowSearch(true)}
          onStats={() => setCurrentView('level-selector')}
          onProfile={() => setCurrentView('profile')}
        />
      </>
    );
  }

  // VISTA 1: MENÚ PRINCIPAL
  if (currentView === 'menu') {
    return (
      <MenuView
        globalStyles={globalStyles}
        modal={modal}
        testHistory={scopedHistory}
        failedQuestions={scopedFailed}
        favoriteQuestions={scopedFavorites}
        doubtQuestions={scopedDoubts}
        allQuestions={allQuestions}
        selectedBlock={selectedBlock}
        setSelectedBlock={setSelectedBlock}
        availableBlocks={availableBlocks}
        convocatoria={convocatoria}
        isAdifPuesto={isAdifPuesto}
        isPremium={hasAccess}
        userProfileData={userProfileData}
        user={user}
        streak={streak}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentView={currentView}
        setCurrentView={setCurrentView}
        startOfficialTest={startOfficialTest}
        startPsicoTest={startPsicoTest}
        startNewTest={startNewTest}
        startFailedTest={startFailedTest}
        startFavoritesTest={startFavoritesTest}
        startDoubtTest={startDoubtTest}
        startFlashcardTest={startFlashcardTest}
        handleLogout={handleLogout}
        pwaInstallEvent={pwaInstallEvent}
        setPwaInstallEvent={setPwaInstallEvent}
        streakToast={streakToast}
      />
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
              {RESOURCE_GROUPS.map((g, gi) => (
                <div key={gi} style={{ marginBottom: '1.5rem' }}>
                  <div style={{ color: '#FFB300', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>{g.title}</div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginBottom: '0.7rem', lineHeight: 1.5 }}>{g.note}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {g.links.map((r, i) => {
                      const Icon = RESOURCE_ICONS[r.icon];
                      return (
                        <motion.a
                          key={i}
                          href={r.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => openExternal(e, r.href)}
                          className="opo-resource-link"
                          initial={{ opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 + i * 0.07, duration: 0.25, ease: 'easeOut' }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="opo-resource-icon" style={{ background: r.bg }}><Icon size={22} color="#FFB300" /></div>
                          <div style={{ flex: 1 }}>
                            <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem', fontFamily: "'Sora', system-ui" }}>{r.title}</div>
                            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem' }}>{r.desc}</div>
                          </div>
                          <ExternalLink size={16} color="rgba(255,255,255,0.25)" />
                        </motion.a>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Practica por bloque: lleva al menú con el bloque elegido */}
              <div style={{ marginTop: '1rem' }}>
                <div style={{ color: '#FFB300', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>Practica por bloque</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginBottom: '0.7rem', lineHeight: 1.5 }}>Elige un bloque del temario y te llevamos al menú con ese bloque seleccionado.</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {availableBlocks.filter(b => b !== 'Todos').map(b => (
                    <button key={b} onClick={() => { setSelectedBlock(b); setCurrentView('menu'); }}
                      style={{ padding: '0.5rem 0.85rem', borderRadius: '999px', border: '1px solid rgba(121,134,203,0.3)', background: 'rgba(121,134,203,0.1)', color: '#c5cae9', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Nunito', system-ui" }}>
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', marginTop: '1.5rem', lineHeight: 1.5 }}>Enlaces comprobados el 21/11/2026. Si alguno no abre o ha cambiado, avísanos desde Soporte.</p>
            </div>
          </div>
        </motion.div>
        <BottomNav
          currentView={currentView}
          showSearch={showSearch}
          onHome={() => setCurrentView('selector')}
          onSearch={() => setShowSearch(true)}
          onStats={() => setCurrentView('level')}
          onProfile={() => setCurrentView('profile')}
        />
        <OpoModal />
        {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
      </>
    );
  }

  // VISTA: PERFIL
  if (currentView === 'profile') {
    return (
      <ProfileView
        currentView={currentView}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        globalStyles={globalStyles}
        user={user}
        userProfileData={userProfileData}
        isPremium={isPremium} premiumEnabled={PREMIUM_ENABLED}
        testHistory={scopedHistory}
        failedQuestions={scopedFailed}
        favoriteQuestions={scopedFavorites}
        doubtQuestions={scopedDoubts}
        allQuestions={allQuestions}
        blockStats={calculateBlockStats(scopedHistory, availableBlocks)}
        availableBlocks={availableBlocks}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        passwordMessage={passwordMessage}
        isUpdatingPassword={isUpdatingPassword}
        handleUpdatePassword={handleUpdatePassword}
        handleSendPasswordLink={handleSendPasswordLink}
        notifPermission={notifPermission}
        requestNotifications={requestNotifications}
        resetStatistics={resetStatistics}
        isResetting={isResetting}
        deleteAccount={deleteAccount}
        setCurrentView={setCurrentView}
        setPaywallDefaultPlan={setPaywallDefaultPlan}
        paywallDefaultPlan={paywallDefaultPlan}
        fetchUserProfileData={fetchUserProfileData}
        streakToast={streakToast}
        modal={modal}
        handleLogout={handleLogout}
      />
    );
  }

  // VISTA: HISTORIAL
  if (currentView === 'history') {
    return (
      <HistoryView
        currentView={currentView}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        globalStyles={globalStyles}
        testHistory={scopedHistory}
        setCurrentView={setCurrentView}
        modal={modal}
      />
    );
  }

  // VISTA: PROGRESIÓN (Gamificación)
  if (currentView === 'progression') {
    return (
      <ProgressionView
        globalStyles={globalStyles}
        userProgressData={{ totalXp, unlockedBadges }}
        testHistory={scopedHistory}
        currentView={currentView}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        setCurrentView={setCurrentView}
        streak={streak}
      />
    );
  }

  // VISTA: FLASHCARD (se activa cuando currentView==='test' && isFlashcardMode)
  if (currentView === 'test' && isFlashcardMode) {
    return (
      <FlashcardView
        currentQuestions={currentQuestions}
        currentQuestionIndex={currentQuestionIndex}
        globalStyles={globalStyles}
        flashcardScore={flashcardScore}
        flashcardRevealed={flashcardRevealed}
        setFlashcardRevealed={setFlashcardRevealed}
        setIsFlashcardMode={setIsFlashcardMode}
        setCurrentView={setCurrentView}
        setCurrentQuestionIndex={setCurrentQuestionIndex}
        setTestResult={setTestResult}
        setFlashcardScore={setFlashcardScore}
        modal={modal}
      />
    );
  }

  // VISTA: RESULTADOS
  if (currentView === 'results') {
    return (
      <ResultsView
        currentView={currentView}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        currentQuestions={currentQuestions}
        testResult={testResult}
        isOfficialMode={isOfficialMode}
        timeLeft={timeLeft}
        testTypeInfo={testTypeInfo}
        userAnswers={userAnswers}
        globalStyles={globalStyles}
        shareResult={shareResult}
        startOfficialTest={startOfficialTest}
        startFailedTest={startFailedTest}
        startFavoritesTest={startFavoritesTest}
        startDoubtTest={startDoubtTest}
        startPsicoTest={startPsicoTest}
        startNewTest={startNewTest}
        setCurrentView={setCurrentView}
        modal={modal}
      />
    );
  }

  // VISTA: REVISIÓN
  if (currentView === 'review') {
    return (
      <ReviewView
        currentView={currentView}
        showSearch={showSearch}
        setShowSearch={setShowSearch}
        currentQuestions={currentQuestions}
        userAnswers={userAnswers}
        favoriteQuestions={scopedFavorites}
        doubtQuestions={scopedDoubts}
        globalStyles={globalStyles}
        toggleDoubt={toggleDoubt}
        toggleFavorite={toggleFavorite}
        setCurrentView={setCurrentView}
        modal={modal}
      />
    );
  }

  // VISTA: TEST EN CURSO
  if (currentView === 'test' && !isFlashcardMode) {
    return (
      <>
        <TestView
          currentQuestions={currentQuestions}
          currentQuestionIndex={currentQuestionIndex}
          userAnswers={userAnswers}
          showExplanation={showExplanation}
          isOfficialMode={isOfficialMode}
          timeLeft={timeLeft}
          testTypeInfo={testTypeInfo}
          isReviewMode={isReviewMode}
          selectedBlock={selectedBlock}
          isSaving={isSaving}
          doubtQuestions={scopedDoubts}
          favoriteQuestions={scopedFavorites}
          toggleDoubt={toggleDoubt}
          toggleFavorite={toggleFavorite}
          handleOptionClick={handleOptionClick}
          handleNext={handleNext}
          handlePrev={handlePrev}
          showConfirm={showConfirm}
          setCurrentView={setCurrentView}
          globalStyles={globalStyles}
        />
        {/* Sin BottomNav durante el test: tapaba los botones Anterior/Siguiente */}
        <OpoModal modal={modal} />
      </>
    );
  }
}