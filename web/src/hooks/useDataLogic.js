export function useDataLogic(db, state, showAlert) {
  const {
    user, favoriteQuestions, setFavoriteQuestions, failedQuestions, setFailedQuestions,
    doubtQuestions, setDoubtQuestions, testHistory, setIsSaving, setIsResetting,
    streak, setStreak
  } = state;

  const toggleFavorite = async (questionId) => {
    if (!user) return;
    const { doc: docRef, setDoc, arrayRemove, arrayUnion } = await import('firebase/firestore');
    const isFavorite = favoriteQuestions.includes(questionId);
    const progressRef = docRef(db, 'users', user.uid, 'progress', 'data');
    try {
      if (isFavorite) {
        setFavoriteQuestions(prev => prev.filter(id => id !== questionId));
        await setDoc(progressRef, { favoriteIds: arrayRemove(questionId) }, { merge: true });
      } else {
        setFavoriteQuestions(prev => [...prev, questionId]);
        await setDoc(progressRef, { favoriteIds: arrayUnion(questionId) }, { merge: true });
      }
    } catch (error) {}
  };

  const toggleDoubt = async (questionId) => {
    if (!user) return;
    const { doc: docRef, setDoc, arrayRemove, arrayUnion } = await import('firebase/firestore');
    const isDoubt = doubtQuestions.includes(questionId);
    const progressRef = docRef(db, 'users', user.uid, 'progress', 'data');
    try {
      if (isDoubt) {
        setDoubtQuestions(prev => prev.filter(id => id !== questionId));
        await setDoc(progressRef, { doubtIds: arrayRemove(questionId) }, { merge: true });
      } else {
        setDoubtQuestions(prev => [...prev, questionId]);
        await setDoc(progressRef, { doubtIds: arrayUnion(questionId) }, { merge: true });
      }
    } catch (e) {}
  };

  const forceSync = async () => {
    if (!user) return;
    const { doc: docRef, getDoc } = await import('firebase/firestore');
    const btn = document.getElementById('sync-btn');
    if (btn) btn.classList.add('animate-spin');
    try {
      const progressRef = docRef(db, 'users', user.uid, 'progress', 'data');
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

  const resetStatistics = async (showConfirm) => {
    if (!user) return;
    const confirm1 = await showConfirm('¿Borrar todo?', 'Se borrarán todos tus tests, fallos y favoritas.', 'delete', 'Sí', 'Cancelar');
    if (!confirm1) return;
    const confirm2 = await showConfirm('Última confirmación', '¿Seguro?', 'warning', 'Borrar', 'No');
    if (!confirm2) return;

    const { doc: docRef, setDoc, collection: collectionRef, getDocs, deleteDoc } = await import('firebase/firestore');
    setIsResetting(true);
    try {
      const historyRef = collectionRef(db, 'users', user.uid, 'history');
      const snapshot = await getDocs(historyRef);
      const deletePromises = snapshot.docs.map(docSnap => deleteDoc(docRef(db, 'users', user.uid, 'history', docSnap.id)));
      await Promise.all(deletePromises);

      const progressRef = docRef(db, 'users', user.uid, 'progress', 'data');
      await setDoc(progressRef, { failedIds: [], favoriteIds: [], doubtIds: [] });

      setDoubtQuestions([]);
      localStorage.removeItem('opo_streak');
      localStorage.removeItem('opo_last_study');
      setStreak(0);
      showAlert('¡Listo!', 'Estadísticas borradas correctamente.', 'success');
    } catch (error) {
      showAlert('Error', 'No se pudo borrar los datos.', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const shareResult = async (testResult) => {
    const emoji = testResult.percentage >= 50 ? '✅' : '📚';
    const text = `${emoji} He obtenido un ${testResult.percentage}% en el simulacro OPE Renfe 2026 con El Opositor.\n🚂 ¡A por la plaza! El Opositor`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Mi resultado OPE Renfe 2026', text, url: 'https://play.google.com/store/apps/details?id=com.leo.elopositor' }); }
      catch(e) {}
    } else {
      try {
        await navigator.clipboard.writeText(text);
        showAlert('¡Copiado!', 'Resultado copiado al portapapeles.', 'success');
      } catch(e) {}
    }
  };

  const calculateBlockStats = (availableBlocks) => {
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

  const handlePaymentSuccess = async (setCurrentView) => {
    if (!user) return;
    const { doc: docRef, setDoc } = await import('firebase/firestore');
    try {
      const userRef = docRef(db, 'users', user.uid);
      await setDoc(userRef, { isPremium: true }, { merge: true });
      setCurrentView('selector');
      showAlert('¡Bienvenido!', 'Pago activado correctamente.', 'success');
    } catch (error) {}
  };

  return {
    toggleFavorite, toggleDoubt, forceSync, resetStatistics,
    shareResult, calculateBlockStats, handlePaymentSuccess
  };
}
