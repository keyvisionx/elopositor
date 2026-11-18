import React, { useEffect, useState } from 'react';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, doc as fsDoc, setDoc } from 'firebase/firestore';
import { UserCircle, Home as HomeIcon, CreditCard, BarChart3, KeyRound, Mail, Trash2, Loader2, Check, Lock, Smartphone, LogOut, Power } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateBlockStats } from '../utils/testHelpers';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';

// Recorta al centro y reduce la imagen a un cuadrado de "size" px (JPEG).
async function resizeToSquare(file, size = 256) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d').drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
  bitmap.close?.();
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob'))), 'image/jpeg', 0.85)
  );
}

export default function ProfileView({
  currentView, showSearch, setShowSearch, searchQuery, setSearchQuery, globalStyles, user, userProfileData, isPremium, premiumEnabled = false,
  testHistory, failedQuestions, favoriteQuestions, blockStats: initialBlockStats,
  availableBlocks, newPassword, setNewPassword, passwordMessage, isUpdatingPassword,
  handleUpdatePassword, notifPermission, requestNotifications, resetStatistics,
  isResetting, deleteAccount, setCurrentView, setPaywallDefaultPlan, paywallDefaultPlan,
  fetchUserProfileData, streakToast, modal, doubtQuestions, allQuestions, handleLogout
}) {
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const handlePhotoChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) { setPhotoError('Elige un archivo de imagen.'); return; }
    if (!user?.uid) { setPhotoError('Inicia sesión para cambiar la foto.'); return; }
    setPhotoBusy(true);
    try {
      const blob = await resizeToSquare(file, 256);
      const fileRef = storageRef(getStorage(), 'avatars/' + user.uid + '.jpg');
      await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(fileRef);
      await setDoc(fsDoc(getFirestore(), 'users', user.uid), { photoURL: url }, { merge: true });
      setPhotoUrl(url);
    } catch (err) {
      setPhotoError('No se pudo guardar la foto. Inténtalo de nuevo.');
    } finally {
      setPhotoBusy(false);
    }
  };

  useEffect(() => {
    if (!userProfileData) {
      fetchUserProfileData();
    }
  }, [userProfileData, fetchUserProfileData]);

  const blockStats = calculateBlockStats(testHistory, availableBlocks);
  const totalTests = testHistory.length;
  const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((s, t) => s + t.percentage, 0) / totalTests) : 0;
  const passedTests = testHistory.filter(t => t.percentage >= 50).length;
  const joinDate = userProfileData?.createdAt
    ? new Date(userProfileData.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  const Section = ({ icon, title, children }) => (
    <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
      <h3 className="opo-title" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        {icon} {title}
      </h3>
      {children}
    </div>
  );

  const Row = ({ label, value, valueColor = 'white' }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid rgba(121,134,203,0.08)' }}>
      <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>{label}</span>
      <span style={{ color: valueColor, fontWeight: 700, fontSize: '0.88rem', fontFamily: "'Sora', system-ui" }}>{value}</span>
    </div>
  );

  return (
    <>
      <motion.div className="opo-screen" style={{ display: 'flex', justifyContent: 'center', paddingTop: '1.5rem', paddingBottom: '6rem' }}
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
        <style>{globalStyles}</style>
        <div style={{ maxWidth: '680px', width: '100%' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCircle size={22} color="#FFB300" /> Mi Perfil
            </h2>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setCurrentView('menu')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
              <HomeIcon size={15} /> Volver
            </motion.button>
          </div>

          {/* BÚSQUEDA */}
          <AnimatePresence>
            {showSearch && allQuestions && (
              <motion.div
                style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(10,14,30,0.96)', display: 'flex', flexDirection: 'column', padding: '1rem' }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                      <input
                        autoFocus
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Buscar pregunta o tema…"
                        className="opo-input"
                        style={{ paddingLeft: '2.5rem', fontSize: '1rem' }}
                      />
                    </div>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                      style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px', padding: '0.75rem 1rem', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                      Cerrar
                    </motion.button>
                  </div>

                  <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {searchQuery.trim().length < 2 ? (
                      <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        <p>Escribe al menos 2 caracteres para buscar</p>
                      </div>
                    ) : (() => {
                      const searchResults = allQuestions.filter(q =>
                        q.pregunta.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (q.bloque && q.bloque.toLowerCase().includes(searchQuery.toLowerCase()))
                      ).slice(0, 30);
                      return searchResults.length === 0 ? (
                        <div style={{ textAlign: 'center', paddingTop: '3rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
                          No se encontraron preguntas para "{searchQuery}"
                        </div>
                      ) : (
                        <>
                          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                            {searchResults.length} resultado{searchResults.length !== 1 ? 's' : ''}
                          </p>
                          {searchResults.map((q, i) => (
                            <motion.div
                              key={q.id || i}
                              className="opo-card-white"
                              style={{ padding: '0.9rem 1rem', cursor: 'default' }}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.03 }}
                            >
                              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                                <span className="opo-badge opo-badge-blue" style={{ fontSize: '0.65rem' }}>{q.bloque}</span>
                                {failedQuestions.includes(q.id) && <span className="opo-badge opo-badge-red" style={{ fontSize: '0.65rem' }}>Fallada</span>}
                                {favoriteQuestions.includes(q.id) && <span className="opo-badge" style={{ fontSize: '0.65rem', background: 'rgba(255,179,0,0.1)', color: '#FFB300', border: '1px solid rgba(255,179,0,0.2)' }}>⭐ Fav</span>}
                                {doubtQuestions.includes(q.id) && <span className="opo-badge" style={{ fontSize: '0.65rem', background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}>❓ Duda</span>}
                              </div>
                              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>{q.pregunta}</p>
                              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', margin: '0.4rem 0 0', fontStyle: 'italic' }}>
                                ✓ {q.opciones?.[q.correcta]}
                              </p>
                            </motion.div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cambiar foto de perfil */}
          <div className="opo-card" style={{ padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: '0.92rem' }}>Foto de perfil</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem' }}>JPG o PNG, se recorta a cuadrado.</div>
            </div>
            <label style={{ cursor: photoBusy ? 'wait' : 'pointer', background: 'rgba(255,179,0,0.15)', border: '1px solid rgba(255,179,0,0.4)', color: '#FFB300', padding: '0.5rem 0.9rem', borderRadius: '10px', fontWeight: 700, fontSize: '0.82rem' }}>
              {photoBusy ? 'Subiendo…' : 'Cambiar foto'}
              <input type="file" accept="image/*" onChange={handlePhotoChange} disabled={photoBusy} style={{ display: 'none' }} />
            </label>
            {photoError && <div style={{ width: '100%', color: '#f87171', fontSize: '0.78rem' }}>{photoError}</div>}
          </div>

          {/* Avatar + email */}
          <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #283593, #1a237e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '2px solid rgba(255,179,0,0.4)' }}>
              {(photoUrl || userProfileData?.photoURL) ? (
                <img src={photoUrl || userProfileData?.photoURL} alt="Foto de perfil" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.2rem', color: '#FFB300' }}>
                {(userProfileData?.nombre?.[0] || user?.email?.[0])?.toUpperCase()}
              </span>}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {userProfileData?.nombre && <div style={{ color: 'white', fontWeight: 700, fontFamily: "'Sora', system-ui", fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfileData.nombre}</div>}
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                {!premiumEnabled ? null : isPremium ? <span className="opo-badge opo-badge-gold">✦ Premium</span> : <span className="opo-badge" style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>Acceso limitado</span>}
                {joinDate && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', display: 'flex', alignItems: 'center' }}>Desde {joinDate}</span>}
              </div>
            </div>
          </div>

          {/* Suscripción */}
          <Section icon={<CreditCard size={15} color="#FFB300" />} title="Suscripción y Acceso">
            {!premiumEnabled ? (<div style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '14px', padding: '1rem 1.25rem' }}><div style={{ color: '#4ade80', fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.4rem' }}>Acceso completo y gratuito</div><p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', lineHeight: 1.6, margin: 0 }}>Puedes usar todos los tests, simulacros y estadísticas sin pagar. La app es gratuita y muestra anuncios de forma ocasional. Más adelante ofreceremos una versión Premium.</p></div>) : isPremium ? (
              <>
                <div style={{ background: 'linear-gradient(135deg, rgba(255,179,0,0.1), rgba(255,179,0,0.04))', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ color: '#FFB300', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.95rem' }}>Plan Premium</div>
                    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: '0.2rem' }}>Acceso completo · Plan Anual</div>
                  </div>
                  <span style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)', color: '#4ade80', fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: '99px', whiteSpace: 'nowrap' }}>● Activo</span>
                </div>
                <Row label="Plan" value="Premium — Plan Anual" valueColor="#FFB300" />
                <Row label="Estado" value="Activo" valueColor="#4ade80" />
                {joinDate && <Row label="Fecha de acceso" value={joinDate} />}
                <Row label="Próxima renovación" value={userProfileData?.createdAt ? new Date(new Date(userProfileData.createdAt).setFullYear(new Date(userProfileData.createdAt).getFullYear() + 1)).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Consultar en Google Play'} valueColor="white" />
                <p style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.75rem', lineHeight: 1.6, marginTop: '1rem', marginBottom: 0 }}>
                  Tu suscripción se renovará automáticamente al finalizar el periodo anual. Puedes gestionarla desde los ajustes de Google Play. Para cualquier incidencia escríbenos a <span style={{ color: '#FFB300' }}>perezperezleocadio@gmail.com</span>
                </p>
              </>
            ) : (
              <>
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
                  <div style={{ color: 'rgba(255,255,255,0.55)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.75rem' }}>Con acceso limitado puedes:</div>
                  {['Tests de práctica por bloques', 'Repaso de preguntas falladas', 'Flashcards y favoritas'].map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <Check size={13} color="#4ade80" />
                      <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>{f}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.4rem' }}>Solo con Premium:</div>
                    {['Simulacro de examen cronometrado', 'Estadísticas avanzadas de rendimiento', 'Actualizaciones del banco de preguntas'].map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <Lock size={13} color="rgba(255,179,0,0.4)" />
                        <span style={{ color: 'rgba(255,255,255,0.28)', fontSize: '0.82rem' }}>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                  <div onClick={() => setPaywallDefaultPlan('mensual')} style={{ flex: 1, background: paywallDefaultPlan === 'mensual' ? 'rgba(255,179,0,0.1)' : 'rgba(255,255,255,0.03)', border: paywallDefaultPlan === 'mensual' ? '2px solid #FFB300' : '1.5px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '1rem', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
                    <div style={{ color: paywallDefaultPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Mensual</div>
                    <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Mensual</div>
                  </div>
                  <div onClick={() => setPaywallDefaultPlan('anual')} style={{ flex: 1, background: paywallDefaultPlan === 'anual' ? 'rgba(255,179,0,0.1)' : 'rgba(255,255,255,0.03)', border: paywallDefaultPlan === 'anual' ? '2px solid #FFB300' : '1.5px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '1rem', cursor: 'pointer', textAlign: 'center', position: 'relative' }}>
                    {paywallDefaultPlan === 'anual' && <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>}
                    <div style={{ color: paywallDefaultPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Anual</div>
                    <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Anual</div>
                  </div>
                </div>
                <button onClick={() => setCurrentView('paywall')} style={{ width: '100%', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1.1rem', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
                  <Smartphone size={18} /> {paywallDefaultPlan === 'mensual' ? 'Suscribirme por 2,99€ / mes' : 'Suscribirme por 14,99€ / año'}
                </button>
                <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', marginTop: '0.75rem', marginBottom: 0 }}>Pago seguro gestionado por Google Play</p>
              </>
            )}
          </Section>

          {/* Estadísticas */}
          <Section icon={<BarChart3 size={15} color="#7986CB" />} title="Mis Estadísticas">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.65rem', marginBottom: '1.25rem' }}>
              {[
                { label: 'Tests realizados', value: totalTests, color: 'white' },
                { label: 'Nota media', value: `${avgScore}%`, color: avgScore >= 50 ? '#86efac' : '#f87171' },
                { label: 'Tests aprobados', value: passedTests, color: '#86efac' },
                { label: 'Por repasar', value: failedQuestions.length, color: failedQuestions.length > 0 ? '#f87171' : '#86efac' },
                { label: 'Favoritas', value: favoriteQuestions.length, color: '#FFB300' },
                { label: 'Tasa aprobado', value: totalTests > 0 ? `${Math.round((passedTests/totalTests)*100)}%` : '—', color: '#7986CB' },
              ].map((s, i) => (
                <motion.div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(121,134,203,0.12)', borderRadius: '12px', padding: '0.85rem 1rem' }}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.25 }}>
                  <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.72rem', marginBottom: '0.3rem' }}>{s.label}</div>
                  <div style={{ color: s.color, fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.3rem', lineHeight: 1 }}>{s.value}</div>
                </motion.div>
              ))}
            </div>
            {blockStats.length > 0 && (
              <>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Rendimiento por bloque</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {blockStats.map((stat, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>{stat.name}</span>
                        <span style={{ color: stat.percentage >= 50 ? '#86efac' : '#f87171', fontSize: '0.8rem', fontWeight: 700, fontFamily: "'Sora', system-ui" }}>{stat.percentage}%</span>
                      </div>
                      <div className="opo-progress-bar">
                        <div className="opo-progress-fill" style={{ width: `${stat.percentage}%`, background: stat.percentage >= 50 ? '#4ade80' : '#f87171' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {blockStats.length === 0 && (
              <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0', margin: 0 }}>
                Completa tests para ver tu rendimiento por bloque
              </p>
            )}
          </Section>

          {/* Recordatorios */}
          <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
            <h3 className="opo-title" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7986CB" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              Recordatorios de estudio
            </h3>
            {notifPermission === 'granted' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
                <div>
                  <div style={{ color: '#86efac', fontWeight: 700, fontSize: '0.85rem' }}>Notificaciones activas</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>Recibirás recordatorios para mantener tu racha</div>
                </div>
              </div>
            ) : notifPermission === 'denied' ? (
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', lineHeight: 1.5 }}>
                Notificaciones bloqueadas en tu navegador. Actívalas en los ajustes del sitio.
              </div>
            ) : (
              <div>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', lineHeight: 1.5, margin: '0 0 0.75rem' }}>
                  Activa las notificaciones y te avisaremos cuando lleves más de 2 días sin estudiar para que no pierdas tu racha.
                </p>
                <motion.button whileTap={{ scale: 0.97 }} onClick={requestNotifications}
                  style={{ width: '100%', padding: '0.75rem', background: 'rgba(121,134,203,0.12)', border: '1px solid rgba(121,134,203,0.3)', borderRadius: '12px', color: '#7986CB', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                  Activar recordatorios
                </motion.button>
              </div>
            )}
          </div>

          {/* Seguridad */}
          <Section icon={<KeyRound size={15} color="#7986CB" />} title="Seguridad">
            {passwordMessage.text && (
              <div style={{ background: passwordMessage.type === 'error' ? 'rgba(226,75,74,0.12)' : 'rgba(74,222,128,0.1)', border: `1px solid ${passwordMessage.type === 'error' ? 'rgba(226,75,74,0.3)' : 'rgba(74,222,128,0.25)'}`, borderRadius: '10px', padding: '0.75rem', color: passwordMessage.type === 'error' ? '#f87171' : '#86efac', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {passwordMessage.text}
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Lock size={15} color="rgba(255,255,255,0.25)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                  className="opo-input" style={{ paddingLeft: '2.4rem' }} placeholder="Nueva contraseña (mín. 6)" minLength={6} />
              </div>
              <motion.button whileTap={{ scale: 0.95 }} onClick={handleUpdatePassword} disabled={isUpdatingPassword || newPassword.length < 6} className="opo-btn-primary"
                style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', borderRadius: '12px' }}>
                {isUpdatingPassword ? <Loader2 size={16} className="opo-spin" /> : 'Actualizar'}
              </motion.button>
            </div>
          </Section>

          {/* SOPORTE */}
          <Section icon={<Mail size={15} color="#7986CB" />} title="Soporte y Ayuda">
            <a href="mailto:perezperezleocadio@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,179,0,0.06)', border: '1px solid rgba(255,179,0,0.15)', borderRadius: '12px', padding: '0.85rem 1rem', textDecoration: 'none', marginBottom: '0.75rem' }}>
              <Mail size={18} color="#FFB300" />
              <div>
                <div style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>Contactar soporte</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>perezperezleocadio@gmail.com · respuesta en 48h</div>
              </div>
            </a>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[['Aviso Legal','aviso'],['Privacidad','privacidad'],['Términos','terminos']].map(([label, view]) => (
                <button key={view} onClick={() => setCurrentView(view)}
                  style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.5rem 0.25rem', color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Nunito', system-ui" }}>
                  {label}
                </button>
              ))}
            </div>
          </Section>

          {/* Sesión */}
          <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
            <h3 className="opo-title" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <LogOut size={15} color="#7986CB" />
              Sesión
            </h3>
            <motion.button whileTap={{ scale: 0.95 }} onClick={handleLogout}
              style={{ width: '100%', padding: '0.85rem 1rem', background: 'rgba(121,134,203,0.12)', border: '1.5px solid rgba(121,134,203,0.3)', borderRadius: '12px', color: '#7986CB', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <LogOut size={16} /> Cerrar sesión
            </motion.button>
          </div>

          {/* Zona de peligro */}
          <div style={{ border: '1px solid rgba(248,113,113,0.2)', borderRadius: '16px', padding: '1.5rem', background: 'rgba(248,113,113,0.03)', marginBottom: '1rem' }}>
            <h3 className="opo-title" style={{ color: '#f87171', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              ⚠️ Zona de peligro
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(121,134,203,0.1)' }}>
                <div>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>Resetear estadísticas</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>Borra todo el historial, fallos y favoritas</div>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={resetStatistics} disabled={isResetting} className="opo-btn-outline"
                  style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', borderRadius: '10px', borderColor: 'rgba(248,113,113,0.35)', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                  <Trash2 size={14} /> {isResetting ? 'Borrando...' : 'Resetear'}
                </motion.button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem', background: 'rgba(248,113,113,0.05)', borderRadius: '12px', border: '1px solid rgba(248,113,113,0.15)' }}>
                <div>
                  <div style={{ color: '#f87171', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>Eliminar cuenta</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>Borra tu cuenta y todos tus datos permanentemente</div>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={deleteAccount}
                  style={{ background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.4)', color: '#f87171', borderRadius: '10px', padding: '0.6rem 1rem', fontSize: '0.82rem', cursor: 'pointer', fontFamily: "'Nunito', system-ui", fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                  <Trash2 size={14} /> Eliminar cuenta
                </motion.button>
              </div>
            </div>
          </div>

        </div>
      </motion.div>
      <BottomNav
        currentView={currentView}
        showSearch={showSearch}
        onHome={() => setCurrentView('selector')}
        onSearch={() => setShowSearch(true)}
        onStats={() => setCurrentView('level-selector')}
        onProfile={() => setCurrentView('profile')}
      />
      <OpoModal modal={modal} />
      {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
    </>
  );
}
