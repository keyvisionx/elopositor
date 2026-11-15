import { useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { TEST_DURATION_SECONDS } from '../constants';

export function useAppEffects(auth, db, state, showConfirm, showAlert, finishTestAndSave) {
  const {
    user, setUser, setIsPremium, setCurrentView, setAuthLoading, setPendingVerification,
    setTestHistory, setFailedQuestions, setFavoriteQuestions, setDoubtQuestions,
    currentView, timeLeft, setTimeLeft, showExplanation,
    setStreak, setAdMobReady, adMobReady, isPremium, showSearch
  } = state;

  const currentViewRef = useRef(currentView);
  useEffect(() => { currentViewRef.current = currentView; }, [currentView]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        if (!currentUser.emailVerified) {
          setIsPremium(false);
          setPendingVerification(true);
          setCurrentView('login');
          setAuthLoading(false);
          return;
        }
        const { doc: docRef, getDoc } = await import('firebase/firestore');
        const userDocRef = docRef(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.streak) {
            const localStreak = parseInt(localStorage.getItem('opo_streak') || '0');
            if (data.streak > localStreak) {
              setStreak(data.streak);
              localStorage.setItem('opo_streak', String(data.streak));
            }
            if (data.lastStudyDate) localStorage.setItem('opo_last_study', data.lastStudyDate);
          }
          setIsPremium(data.isPremium === true);
          setCurrentView(data.isPremium ? 'selector' : 'paywall');
        } else {
          setIsPremium(false);
          setCurrentView('paywall');
        }
      } else {
        setIsPremium(false);
        setCurrentView(prev => prev === 'home' ? 'home' : 'login');
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firebase data listener
  useEffect(() => {
    if (!user) {
      setTestHistory([]);
      setFailedQuestions([]);
      setFavoriteQuestions([]);
      return;
    }

    const setupListeners = async () => {
      const { collection: collectionRef, doc: docRef, onSnapshot } = await import('firebase/firestore');

      const historyRef = collectionRef(db, 'users', user.uid, 'history');
      const unsubscribeHistory = onSnapshot(historyRef, (snapshot) => {
        const historyData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        historyData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setTestHistory(historyData);
      });

      const progressRef = docRef(db, 'users', user.uid, 'progress', 'data');
      const unsubscribeProgress = onSnapshot(progressRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFailedQuestions(data.failedIds || []);
          setFavoriteQuestions(data.favoriteIds || []);
          setDoubtQuestions(data.doubtIds || []);
        } else {
          setFailedQuestions([]);
          setFavoriteQuestions([]);
        }
      });

      return () => {
        unsubscribeHistory();
        unsubscribeProgress();
      };
    };

    let unsubscribe;
    setupListeners().then(fn => { unsubscribe = fn; });
    return () => { if (unsubscribe) unsubscribe(); };
  }, [user]);

  // Timer
  useEffect(() => {
    let interval = null;
    if (currentView === 'test' && !showExplanation && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (currentView === 'test' && timeLeft === 0 && !showExplanation) {
      setCurrentView('saving');
      showAlert('¡Tiempo agotado!', 'El test se enviará automáticamente.', 'time').then(() => finishTestAndSave());
    }
    return () => clearInterval(interval);
  }, [currentView, showExplanation, timeLeft]);

  // Back button (Android)
  useEffect(() => {
    const setupBackButton = async () => {
      const { App: CapacitorApp } = await import('@capacitor/app');

      const handleBackButton = () => {
        const view = currentViewRef.current;
        if (view === 'home' || view === 'login' || view === 'selector') {
          CapacitorApp.exitApp();
          return;
        }
        if (view === 'test') {
          showConfirm('¿Salir del test?', 'Se perderá el progreso.', 'exit', 'Sí', 'No')
            .then(ok => { if (ok) setCurrentView('menu'); });
          return;
        }
        if (view === 'menu') {
          setCurrentView('selector');
          return;
        }
        setCurrentView('menu');
      };

      CapacitorApp.addListener('backButton', handleBackButton);
      return () => { CapacitorApp.removeAllListeners(); };
    };

    let cleanup;
    setupBackButton().then(fn => { cleanup = fn; });
    return () => { if (cleanup) cleanup(); };
  }, []);

  // AdMob initialization
  useEffect(() => {
    const initAdMob = async () => {
      try {
        const { AdMob } = await import('@capacitor-community/admob');
        await AdMob.initialize({
          requestTrackingAuthorization: true,
          initializeForTesting: true
        });
        setAdMobReady(true);
      } catch (error) {
        console.error('Error al inicializar AdMob:', error);
      }
    };
    initAdMob();
  }, []);

  // AdMob banner management
  useEffect(() => {
    if (!adMobReady) return;

    const manageBanner = async () => {
      try {
        const { AdMob, BannerAdPosition, BannerAdSize } = await import('@capacitor-community/admob');
        const viewsWithMenu = ['selector', 'menu', 'history', 'profile', 'resources', 'results', 'review'];
        const hasAdSpace = viewsWithMenu.includes(currentView) && !isPremium && !showSearch;

        if (!hasAdSpace) {
          try { await AdMob.removeBanner(); } catch (e) {}
          return;
        }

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
}
