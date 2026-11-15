import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Firebase
import { auth, db } from './firebase-config';

// Hooks
import { useAppState } from './hooks/useAppState';
import { useModalSystem } from './hooks/useModalSystem';
import { useAuthLogic } from './hooks/useAuthLogic';
import { useDataLogic } from './hooks/useDataLogic';
import { useAppEffects } from './hooks/useAppEffects';

// Utils & Constants
import { pageVariants, globalStyles } from './constants-styles';
import { TEST_LENGTH, TEST_DURATION_SECONDS } from './constants';

// Views & Components
import Paywall from './Paywall';
import AvisoLegal from './AvisoLegal';
import Privacidad from './Privacidad';
import Terminos from './Terminos';
import Soporte from './Soporte';
import HomePage from './Home';
import ConvocatoriaSelector from './ConvocatoriaSelector';
import AdifSelector from './AdifSelector';

// Question data
import allQuestionsData from './preguntas.json';
import preguntasLogirail from './preguntas_logirail.json';
import preguntasAdif from './preguntas_adif.json';
import preguntasAdifMando from './preguntas_adif_mando.json';
import preguntasPsicotecnicos from './psicotecnicos.json';

export default function App() {
  // Initialize all state
  const appState = useAppState(allQuestionsData || []);
  const { modal, setModal, modalRef, showAlert, showConfirm } = useModalSystem();

  // Get the questions based on convocatoria
  const questionsBank = useMemo(() => {
    const { convocatoria } = appState;
    if (convocatoria === 'logirail') return preguntasLogirail;
    if (convocatoria === 'adif') return preguntasAdif;
    if (convocatoria === 'adif-mando') return preguntasAdifMando;
    return allQuestionsData || [];
  }, [appState.convocatoria]);

  // Initialize logic hooks
  const authLogic = useAuthLogic(auth, db, appState, showAlert);
  const dataLogic = useDataLogic(db, appState, showAlert);

  // Full state with additional properties
  const fullState = {
    ...appState,
    preguntasPsicotecnicos,
    updateStreak: handleUpdateStreak,
    finishTestAndSave
  };

  // Run all effects
  useAppEffects(auth, db, fullState, showConfirm, showAlert, finishTestAndSave);

  // ==================== HANDLERS ====================
  function handleUpdateStreak() {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('opo_last_study');
    const currentStreak = parseInt(localStorage.getItem('opo_streak') || '0');
    if (lastDate === today) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const newStreak = lastDate === yesterday.toDateString() ? currentStreak + 1 : 1;
    localStorage.setItem('opo_last_study', today);
    localStorage.setItem('opo_streak', String(newStreak));
    appState.setStreak(newStreak);
    if (appState.user) {
      import('firebase/firestore').then(({ doc: docRef, setDoc }) => {
        setDoc(docRef(db, 'users', appState.user.uid), { streak: newStreak, lastStudyDate: today }, { merge: true }).catch(() => {});
      });
    }
    if (newStreak > 1) {
      appState.setStreakToast({ days: newStreak });
      setTimeout(() => appState.setStreakToast(null), 3500);
    }
  }

  async function finishTestAndSave() {
    appState.setIsSaving(true);
    const actualTestLength = appState.currentQuestions.length;
    let correct = 0, incorrect = 0, blank = 0;

    appState.currentQuestions.forEach((q, idx) => {
      const ans = appState.userAnswers[idx];
      if (ans === null || ans === undefined) blank++;
      else if (ans === q.correcta) correct++;
      else incorrect++;
    });

    let rawScore = correct;
    if (appState.isOfficialMode && appState.convocatoria !== 'logirail' && !appState.isAdifPuesto)
      rawScore = correct - (incorrect * 0.333);
    const finalScoreRaw = Math.max(0, rawScore);
    const percentage = Math.round((finalScoreRaw / actualTestLength) * 100);

    appState.setTestResult({ correct, incorrect, blank, rawScore: finalScoreRaw, percentage });

    const timeLimit = appState.isOfficialMode ? 90 * 60 : TEST_DURATION_SECONDS;
    const timeSpent = timeLimit - appState.timeLeft;

    let testTypeLabel = 'Test Aleatorio';
    if (appState.testTypeInfo === 'official') testTypeLabel = 'Simulacro Oficial';
    else if (appState.testTypeInfo === 'failed') testTypeLabel = 'Repaso Falladas';
    else if (appState.testTypeInfo === 'favorites') testTypeLabel = 'Test Favoritas';
    else if (appState.testTypeInfo === 'doubts') testTypeLabel = 'Repaso Dudosas';
    else if (appState.testTypeInfo === 'flashcard') testTypeLabel = 'Modo Flashcard';
    else if (appState.testTypeInfo === 'psico') testTypeLabel = 'Test Psicotécnico';
    else if (appState.selectedBlock !== 'Todos') testTypeLabel = `Tema: ${appState.selectedBlock}`;

    const blockStats = {};
    appState.currentQuestions.forEach((q, idx) => {
      if (!blockStats[q.bloque]) blockStats[q.bloque] = { total: 0, correct: 0 };
      blockStats[q.bloque].total += 1;
      if (appState.userAnswers[idx] === q.correcta) blockStats[q.bloque].correct += 1;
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

    if (appState.user) {
      try {
        const { collection: collectionRef, doc: docRef, setDoc, arrayUnion, arrayRemove, addDoc } = await import('firebase/firestore');
        const historyRef = collectionRef(db, 'users', appState.user.uid, 'history');
        await addDoc(historyRef, newRecord);

        const newFailedIds = [];
        const resolvedFailedIds = [];
        appState.currentQuestions.forEach((q, idx) => {
          const ans = appState.userAnswers[idx];
          if (ans === q.correcta) {
            if (appState.failedQuestions.includes(q.id)) resolvedFailedIds.push(q.id);
          } else if (ans !== null && ans !== undefined) {
            if (!appState.failedQuestions.includes(q.id)) newFailedIds.push(q.id);
          }
        });

        const progressRef = docRef(db, 'users', appState.user.uid, 'progress', 'data');
        if (newFailedIds.length > 0)
          await setDoc(progressRef, { failedIds: arrayUnion(...newFailedIds) }, { merge: true }).catch(() => {});
        if (resolvedFailedIds.length > 0)
          await setDoc(progressRef, { failedIds: arrayRemove(...resolvedFailedIds) }, { merge: true }).catch(() => {});
      } catch (error) {}
    }

    if (!appState.isPremium && appState.adMobReady) {
      try {
        const { AdMob } = await import('@capacitor-community/admob');
        await AdMob.prepareInterstitial({
          adId: 'ca-app-pub-3940256099942544/1033173712',
          isTesting: true
        });
        await AdMob.showInterstitial();
      } catch (adError) {
        console.log('Ad error:', adError);
      }
    }

    appState.setIsSaving(false);
    appState.setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== VIEW ROUTING ====================
  const renderView = () => {
    const { currentView } = appState;

    if (appState.authLoading) {
      return (
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader2 className="opo-spin" size={48} color="#FFB300" />
        </div>
      );
    }

    switch (currentView) {
      case 'home':
        return <HomePage setCurrentView={appState.setCurrentView} />;
      case 'login':
        return (
          <div className="opo-screen">
            <p>Login - integrando componente</p>
          </div>
        );
      case 'selector':
        return (
          <ConvocatoriaSelector
            onSelect={(convocatoriaId) => {
              appState.setConvocatoria(convocatoriaId);
              appState.setCurrentView('menu');
            }}
            user={appState.user}
            nombre={appState.userProfileData?.nombre}
            isPremium={appState.isPremium}
            onGoToProfile={() => appState.setCurrentView('profile')}
            onLogout={() => authLogic.handleLogout()}
          />
        );
      case 'paywall':
        return (
          <Paywall
            isPremium={appState.isPremium}
            defaultPlan={appState.paywallDefaultPlan}
            onSuccess={() => dataLogic.handlePaymentSuccess(appState.setCurrentView)}
            onClose={() => appState.setCurrentView('selector')}
          />
        );
      case 'menu':
        return <div className="opo-screen"><p>Menu</p></div>;
      case 'test':
        return <div className="opo-screen"><p>Test</p></div>;
      case 'results':
        return <div className="opo-screen"><p>Results</p></div>;
      default:
        return <HomePage setCurrentView={appState.setCurrentView} />;
    }
  };

  // ==================== RENDER ====================
  return (
    <>
      <style>{globalStyles}</style>
      <AnimatePresence mode="wait">
        <motion.div key={appState.currentView} variants={pageVariants} initial="hidden" animate="visible" exit="exit">
          {renderView()}
        </motion.div>
      </AnimatePresence>

      {/* Modal System */}
      {modal && (
        <div className="opo-overlay" onClick={() => modal.type === 'alert' && modal.onConfirm()}>
          <div className="opo-modal-box" onClick={e => e.stopPropagation()}>
            <div className="opo-modal-ic">{getModalIcon(modal.icon)}</div>
            <h2 className="opo-modal-title">{modal.title}</h2>
            <p className="opo-modal-msg">{modal.message}</p>
            <div className="opo-modal-footer">
              {modal.type === 'confirm' && (
                <>
                  <button className="opo-btn-outline" onClick={modal.onCancel}>{modal.cancelText}</button>
                  <button className="opo-btn-primary" onClick={modal.onConfirm}>{modal.confirmText}</button>
                </>
              )}
              {modal.type === 'alert' && (
                <button className="opo-btn-primary" onClick={modal.onConfirm} style={{ width: '100%' }}>Entendido</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Streak Toast */}
      {appState.streakToast && (
        <div className="opo-streak-toast">
          <span>🔥</span>
          <span>¡Racha de {appState.streakToast.days} días!</span>
        </div>
      )}
    </>
  );
}

function getModalIcon(icon) {
  const iconMap = {
    'info': '❓', 'success': '✅', 'error': '❌', 'warning': '⚠️',
    'delete': '🗑️', 'exit': '👋', 'time': '⏰'
  };
  return iconMap[icon] || '❓';
}
