import { shuffleArray, shuffleOptions } from '../utils/helpers';
import { TEST_LENGTH, TEST_DURATION_SECONDS } from '../constants';

export function useTestLogic(allQuestions, state, showAlert) {
  const {
    user, isPremium, convocatoria, isAdifPuesto, selectedBlock, isOfficialMode,
    currentQuestions, currentQuestionIndex, userAnswers, testTypeInfo, timeLeft,
    setCurrentView, setCurrentQuestions, setCurrentQuestionIndex, setShowExplanation,
    setIsOfficialMode, setIsReviewMode, setTestTypeInfo, setUserAnswers, setTimeLeft,
    setTestResult, setIsSaving, failedQuestions, favoriteQuestions, doubtQuestions,
    setFailedQuestions, setFavoriteQuestions, setDoubtQuestions, isFlashcardMode,
    flashcardScore, setIsFlashcardMode, setFlashcardRevealed, setFlashcardScore,
    updateStreak, availableBlocks, preguntasPsicotecnicos
  } = state;

  const prepareAndStartTest = (sourceQuestions, mode) => {
    const isOfficial = mode === 'official';
    const isReview = mode === 'failed';
    const isFavorites = mode === 'favorites';

    let filteredQuestions = sourceQuestions;
    if (!isReview && !isOfficial && !isFavorites && selectedBlock !== 'Todos') {
      filteredQuestions = sourceQuestions.filter(q => q.bloque === selectedBlock);
    }

    if (filteredQuestions.length === 0) {
      showAlert('Sin preguntas', 'No hay preguntas disponibles.', 'info');
      return;
    }

    const testLength = isOfficial ? (convocatoria === 'logirail' ? 20 : isAdifPuesto ? 30 : 60) : TEST_LENGTH;
    const duration = isOfficial ? 90 * 60 : TEST_DURATION_SECONDS;
    const questionsToPick = Math.min(filteredQuestions.length, testLength);
    const shuffled = shuffleArray(filteredQuestions);
    let selected = shuffled.slice(0, questionsToPick).map(shuffleOptions);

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
    const minQ = convocatoria === 'logirail' ? 20 : isAdifPuesto ? 30 : 60;
    if (!allQuestions || allQuestions.length < minQ) {
      showAlert('Banco insuficiente', `Se necesitan al menos ${minQ} preguntas.`, 'error');
      return;
    }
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
    const selected = shuffled.slice(0, PSICO_LENGTH).map(shuffleOptions);

    setIsOfficialMode(false);
    setIsReviewMode(false);
    setTestTypeInfo('psico');
    setCurrentQuestions(selected);
    setCurrentQuestionIndex(0);
    setTestResult({ correct: 0, incorrect: 0, blank: 0, rawScore: 0, percentage: 0 });
    setShowExplanation(false);
    setTimeLeft(25 * 60);
    setUserAnswers(new Array(PSICO_LENGTH).fill(null));
    setCurrentView('test');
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
    if (isOfficialMode && convocatoria !== 'logirail' && !isAdifPuesto)
      rawScore = correct - (incorrect * 0.333);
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
        if (newFailedIds.length > 0)
          await setDoc(progressRef, { failedIds: arrayUnion(...newFailedIds) }, { merge: true }).catch(() => {});
        if (resolvedFailedIds.length > 0)
          await setDoc(progressRef, { failedIds: arrayRemove(...resolvedFailedIds) }, { merge: true }).catch(() => {});
      } catch (error) {}
    }

    setIsSaving(false);
    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    prepareAndStartTest,
    startOfficialTest, startNewTest, startFailedTest, startFavoritesTest,
    startFlashcardTest, startDoubtTest, startPsicoTest,
    handleOptionClick, handleNext, finishTestAndSave
  };
}
