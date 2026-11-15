import { useState, useCallback } from 'react';

export function useAppState(allQuestions) {
  // Views
  const [currentView, setCurrentView] = useState('home');

  // Auth & Premium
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

  // Database
  const [testHistory, setTestHistory] = useState([]);
  const [failedQuestions, setFailedQuestions] = useState([]);
  const [favoriteQuestions, setFavoriteQuestions] = useState([]);
  const [doubtQuestions, setDoubtQuestions] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Test state
  const [selectedBlock, setSelectedBlock] = useState('Todos');
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isOfficialMode, setIsOfficialMode] = useState(false);
  const [testTypeInfo, setTestTypeInfo] = useState('');
  const [userAnswers, setUserAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [testResult, setTestResult] = useState({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });

  // Profile
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [userProfileData, setUserProfileData] = useState(null);

  // Features
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('opo_streak') || '0'));
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [flashcardScore, setFlashcardScore] = useState({ knew: 0, didntKnow: 0 });
  const [pwaInstallEvent, setPwaInstallEvent] = useState(null);
  const [streakToast, setStreakToast] = useState(null);
  const [notifPermission, setNotifPermission] = useState(() => {
    try { return Notification.permission; } catch(e) { return 'default'; }
  });

  const isAdifPuesto = convocatoria === 'adif' || convocatoria === 'adif-mando';
  const availableBlocks = allQuestions && allQuestions.length > 0
    ? ['Todos', ...Array.from(new Set(allQuestions.map(q => q.bloque))).filter(Boolean)].sort()
    : ['Todos'];

  return {
    // Views
    currentView, setCurrentView,
    // Auth
    user, setUser,
    isPremium, setIsPremium,
    convocatoria, setConvocatoria,
    authLoading, setAuthLoading,
    isLoginView, setIsLoginView,
    isForgotPassword, setIsForgotPassword,
    forgotEmail, setForgotEmail,
    forgotMessage, setForgotMessage,
    isSendingReset, setIsSendingReset,
    pendingVerification, setPendingVerification,
    email, setEmail,
    password, setPassword,
    confirmPassword, setConfirmPassword,
    registerStep, setRegisterStep,
    registerProfile, setRegisterProfile,
    authError, setAuthError,
    isAuthenticating, setIsAuthenticating,
    paywallDefaultPlan, setPaywallDefaultPlan,
    adMobReady, setAdMobReady,
    // Database
    testHistory, setTestHistory,
    failedQuestions, setFailedQuestions,
    favoriteQuestions, setFavoriteQuestions,
    doubtQuestions, setDoubtQuestions,
    isSaving, setIsSaving,
    isResetting, setIsResetting,
    // Test
    selectedBlock, setSelectedBlock,
    currentQuestions, setCurrentQuestions,
    currentQuestionIndex, setCurrentQuestionIndex,
    showExplanation, setShowExplanation,
    isReviewMode, setIsReviewMode,
    isOfficialMode, setIsOfficialMode,
    testTypeInfo, setTestTypeInfo,
    userAnswers, setUserAnswers,
    timeLeft, setTimeLeft,
    testResult, setTestResult,
    // Profile
    newPassword, setNewPassword,
    passwordMessage, setPasswordMessage,
    isUpdatingPassword, setIsUpdatingPassword,
    userProfileData, setUserProfileData,
    // Features
    streak, setStreak,
    showOnboarding, setShowOnboarding,
    onboardingStep, setOnboardingStep,
    showSearch, setShowSearch,
    searchQuery, setSearchQuery,
    isFlashcardMode, setIsFlashcardMode,
    flashcardRevealed, setFlashcardRevealed,
    flashcardScore, setFlashcardScore,
    pwaInstallEvent, setPwaInstallEvent,
    streakToast, setStreakToast,
    notifPermission, setNotifPermission,
    // Computed
    isAdifPuesto,
    availableBlocks,
  };
}
