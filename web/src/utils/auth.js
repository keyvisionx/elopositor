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
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const handleLogin = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  await userCredential.user.reload();

  if (!userCredential.user.emailVerified) {
    await signOut(auth);
    throw new Error('Por favor, verifica tu correo antes de entrar.');
  }

  return userCredential.user;
};

export const handleRegister = async (email, password, profileData) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'users', userCredential.user.uid), {
    email: userCredential.user.email,
    isPremium: false,
    createdAt: new Date().toISOString(),
    nombre: profileData.nombre || '',
    oposiciones: profileData.oposiciones || [],
    tiempoExamen: profileData.tiempoExamen || '',
    horasEstudio: profileData.horasEstudio || '',
  });
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

export const handlePasswordReset = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

export const handleLogout = async () => {
  await signOut(auth);
};

export const handleUpdatePassword = async (user, newPassword) => {
  await updatePassword(user, newPassword);
};

export const getUserPremiumStatus = async (uid) => {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (userDoc.exists()) {
    return userDoc.data();
  }
  return null;
};

export const deleteUserAccount = async (user) => {
  const historyRef = collection(db, 'users', user.uid, 'history');
  const histSnap = await getDocs(historyRef);
  await Promise.all(histSnap.docs.map(d => deleteDoc(doc(db, 'users', user.uid, 'history', d.id))));
  await deleteDoc(doc(db, 'users', user.uid, 'progress', 'data'));
  await deleteDoc(doc(db, 'users', user.uid));
  await deleteUser(user);
};
