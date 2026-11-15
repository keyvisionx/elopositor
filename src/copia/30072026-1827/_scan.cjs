const fs = require('fs');
const lines = fs.readFileSync('App.jsx', 'utf8').split('\n');

const compNames = 'BottomNav, ICONS, OpoModal, adMobReady, allQuestions, authError, authLoading, availableBlocks, calculateBlockStats, confirmPassword, convocatoria, currentQuestionIndex, currentQuestions, currentView, currentViewRef, deleteAccount, doubtQuestions, email, failedQuestions, favoriteQuestions, fetchUserProfileData, finishTestAndSave, flashcardRevealed, flashcardScore, forceSync, forgotEmail, forgotMessage, formatDate, globalStyles, handleAuth, handleForgotPassword, handleLogout, handleNext, handleOptionClick, handlePaymentSuccess, handleUpdatePassword, hasAdSpace, initAdMob, isAdifPuesto, isAuthenticating, isFlashcardMode, isForgotPassword, isLoginView, isOfficialMode, isPremium, isResetting, isReviewMode, isSaving, isSendingReset, isUpdatingPassword, modalRef, newPassword, notifPermission, onboardingStep, password, passwordMessage, paywallDefaultPlan, pendingVerification, prepareAndStartTest, pwaInstallEvent, registerProfile, registerStep, requestNotifications, resetStatistics, searchQuery, selectedBlock, setAdMobReady, setAuthError, setAuthLoading, setConfirmPassword, setConvocatoria, setCurrentQuestionIndex, setCurrentQuestions, setCurrentView, setDoubtQuestions, setEmail, setFailedQuestions, setFavoriteQuestions, setFlashcardRevealed, setFlashcardScore, setForgotEmail, setForgotMessage, setIsAuthenticating, setIsFlashcardMode, setIsForgotPassword, setIsLoginView, setIsOfficialMode, setIsPremium, setIsResetting, setIsReviewMode, setIsSaving, setIsSendingReset, setIsUpdatingPassword, setNewPassword, setNotifPermission, setOnboardingStep, setPassword, setPasswordMessage, setPaywallDefaultPlan, setPendingVerification, setPwaInstallEvent, setRegisterProfile, setRegisterStep, setSearchQuery, setSelectedBlock, setShowExplanation, setShowOnboarding, setShowSearch, setStreak, setStreakToast, setTestHistory, setTestResult, setTestTypeInfo, setTimeLeft, setUser, setUserAnswers, setUserProfileData, shareResult, showAlert, showConfirm, showExplanation, showOnboarding, showSearch, startDoubtTest, startFailedTest, startFavoritesTest, startFlashcardTest, startNewTest, startOfficialTest, startPsicoTest, streak, streakToast, testHistory, testResult, testTypeInfo, timeLeft, toggleDoubt, toggleFavorite, updateStreak, user, userAnswers, userProfileData, viewsWithMenu'.split(', ');

const moduleNames = ['RENFE_EXAM_DATE', 'TEST_LENGTH', 'TEST_DURATION_SECONDS', 'formatTime'];

const blocks = {
  login: [1157, 1430],
  selector: [1433, 1615],
  menu: [1651, 2015],
  resources: [2018, 2072],
  profile: [2075, 2372],
  history: [2375, 2475],
  flashcardtest: [2478, 2564],
  results: [2567, 2696],
  review: [2699, 2774],
  test: [2776, 2929],
};

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function used(name, text) {
  const re = new RegExp('(?<![A-Za-z0-9_$])' + escapeRegex(name) + '(?![A-Za-z0-9_$])');
  return re.test(text);
}

for (const [key, [s, e]] of Object.entries(blocks)) {
  const text = lines.slice(s - 1, e).join('\n');
  const foundComp = compNames.filter(n => used(n, text));
  const foundMod = moduleNames.filter(n => used(n, text));
  console.log('=== ' + key + ' (' + (e - s + 1) + ' lines) ===');
  console.log('PROPS: ' + foundComp.join(', '));
  console.log('MODULE: ' + foundMod.join(', '));
  console.log('');
}
