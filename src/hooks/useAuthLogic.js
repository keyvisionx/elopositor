import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
  updatePassword, sendPasswordResetEmail, sendEmailVerification, deleteUser
} from 'firebase/auth';

export function useAuthLogic(auth, db, state, showAlert) {
  const {
    isLoginView, email, password, registerProfile, setAuthError, setIsAuthenticating,
    user, newPassword, setPasswordMessage, setIsUpdatingPassword, setNewPassword,
    setIsPremium, setCurrentView, setPendingVerification, setRegisterStep
  } = state;

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (isLoginView) {
      setIsAuthenticating(true);
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        await userCredential.user.reload();

        if (!userCredential.user.emailVerified) {
          setAuthError('Por favor, verifica tu correo antes de entrar.');
          await signOut(auth);
          setIsAuthenticating(false);
          return;
        }

        setPendingVerification(false);
        const { doc: docRef, getDoc } = await import('firebase/firestore');
        const userDocRef = docRef(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists() && userDoc.data().isPremium === true) {
          setIsPremium(true);
          setCurrentView('selector');
        } else {
          setIsPremium(false);
          setCurrentView('paywall');
        }
      } catch (error) {
        if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential')
          setAuthError('Contraseña o correo incorrectos.');
        else if (error.code === 'auth/user-not-found')
          setAuthError('No existe una cuenta con este correo.');
        else setAuthError('Error de conexión. Inténtalo de nuevo.');
      } finally {
        setIsAuthenticating(false);
      }
      return;
    }

    setIsAuthenticating(true);
    try {
      const { doc: docRef, setDoc } = await import('firebase/firestore');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(docRef(db, 'users', userCredential.user.uid), {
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
      if (error.code === 'auth/email-already-in-use')
        setAuthError('Ya existe una cuenta con este correo.');
      else if (error.code === 'auth/weak-password')
        setAuthError('La contraseña debe tener al menos 6 caracteres.');
      else setAuthError('Error de conexión. Inténtalo de nuevo.');
      setRegisterStep(1);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleForgotPassword = async (e, forgotEmail, setForgotMessage, setForgotEmail, setIsSendingReset) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotMessage({ type: 'error', text: 'Introduce tu correo electrónico.' });
      return;
    }
    setIsSendingReset(true);
    setForgotMessage({ type: '', text: '' });
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotMessage({ type: 'success', text: '¡Correo enviado! Revisa tu bandeja de entrada.' });
      setForgotEmail('');
    } catch (error) {
      if (error.code === 'auth/user-not-found')
        setForgotMessage({ type: 'error', text: 'No existe ninguna cuenta con este correo.' });
      else setForgotMessage({ type: 'error', text: 'Error al enviar el correo.' });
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
      if (error.code === 'auth/requires-recent-login')
        setPasswordMessage({ type: 'error', text: 'Por seguridad, cierra sesión y vuelve a entrar.' });
      else setPasswordMessage({ type: 'error', text: 'Error al actualizar la contraseña.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const deleteAccount = async (showConfirm) => {
    if (!user) return;
    const confirm1 = await showConfirm('¿Eliminar tu cuenta?', 'Se borrarán todos tus datos permanentemente.', 'delete', 'Sí', 'Cancelar');
    if (!confirm1) return;
    const confirm2 = await showConfirm('Última confirmación', '¿Seguro que quieres continuar?', 'warning', 'Eliminar', 'No');
    if (!confirm2) return;

    try {
      const historyRef = collection(db, 'users', user.uid, 'history');
      const histSnap = await getDocs(historyRef);
      await Promise.all(histSnap.docs.map(d => deleteDoc(doc(db, 'users', user.uid, 'history', d.id))));
      await deleteDoc(doc(db, 'users', user.uid, 'progress', 'data'));
      await deleteDoc(doc(db, 'users', user.uid));
      await deleteUser(user);
    } catch (error) {
      if (error.code === 'auth/requires-recent-login')
        showAlert('Reautenticación necesaria', 'Cierra sesión y vuelve a entrar.', 'info');
      else showAlert('Error', 'No se pudo eliminar la cuenta.', 'error');
    }
  };

  return { handleAuth, handleForgotPassword, handleLogout, handleUpdatePassword, deleteAccount };
}
