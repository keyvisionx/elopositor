import React, { useEffect, useState } from 'react';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, doc as fsDoc, setDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { weekKey } from '../utils/study';
import { UserCircle, Home as HomeIcon, CreditCard, BarChart3, KeyRound, Mail, Trash2, Loader2, Check, Lock, Smartphone, LogOut, Power, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateBlockStats } from '../utils/testHelpers';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';
import AvatarCropper from '../components/AvatarCropper';

const OPOSICIONES = ['Renfe OPE Comercial', 'LogiRAIL', 'ADIF', 'AGE / Estado', 'Sanidad', 'Educación', 'Otra'];
const TIEMPOS = ['Menos de 3 meses', '3–6 meses', 'Más de 6 meses', 'No lo sé'];
const HORAS = ['Menos de 1h', '1–2 horas', '2–4 horas', 'Más de 4h'];
const USERNAME_RE = /^[a-zA-Z0-9_.]{3,20}$/;
const labelStyle = { display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontWeight: 700, margin: '0.9rem 0 0.4rem' };

export default function ProfileView({
  currentView, showSearch, setShowSearch, searchQuery, setSearchQuery, globalStyles, user, userProfileData, isPremium, premiumEnabled = false,
  testHistory, failedQuestions, favoriteQuestions, blockStats: initialBlockStats,
  availableBlocks, newPassword, setNewPassword, passwordMessage, isUpdatingPassword,
  handleUpdatePassword, handleSendPasswordLink, notifPermission, requestNotifications, resetStatistics,
  isResetting, deleteAccount, setCurrentView, setPaywallDefaultPlan, paywallDefaultPlan,
  fetchUserProfileData, streakToast, modal, doubtQuestions, allQuestions, handleLogout
}) {
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [pwdConfirm, setPwdConfirm] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [cropFile, setCropFile] = useState(null);
  const emptyForm = { nombre: '', username: '', oposiciones: [], tiempoExamen: '', horasEstudio: '' };
  const [editData, setEditData] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState({ type: '', text: '' });

  // Paso 1: elegir la imagen y abrir el recorte
  const handlePhotoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) { setPhotoError('Elige un archivo de imagen.'); return; }
    if (!user?.uid) { setPhotoError('Inicia sesión para cambiar la foto.'); return; }
    setCropFile(file);
  };

  // Paso 2: subir la foto ya recortada (256×256)
  const handleCropConfirm = async (blob) => {
    setPhotoBusy(true);
    try {
      const fileRef = storageRef(getStorage(), 'avatars/' + user.uid + '.jpg');
      await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(fileRef);
      await setDoc(fsDoc(getFirestore(), 'users', user.uid), { photoURL: url }, { merge: true });
      setPhotoUrl(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now());
      setCropFile(null);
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

  // Rellena el formulario con los datos guardados
  const fillForm = () => setForm({
    nombre: userProfileData?.nombre || '',
    username: userProfileData?.username || '',
    oposiciones: userProfileData?.oposiciones || [],
    tiempoExamen: userProfileData?.tiempoExamen || '',
    horasEstudio: userProfileData?.horasEstudio || '',
  });

  useEffect(() => { if (!editData) fillForm(); }, [userProfileData, editData]);

  // Liga semanal: filas de esta semana, ordenadas por aciertos
  const [league, setLeague] = useState(null);
  useEffect(() => {
    if (!user?.uid) return;
    const week = weekKey();
    getDocs(query(collection(getFirestore(), 'leaderboard'), where('week', '==', week), limit(200)))
      .then(snap => {
        const rows = snap.docs.map(d => d.data()).sort((a, b) => (b.correct || 0) - (a.correct || 0));
        setLeague(rows);
      })
      .catch(() => setLeague([]));
  }, [user?.uid, testHistory.length]);

  const handleSaveData = async () => {
    const username = form.username.trim();
    if (username && !USERNAME_RE.test(username)) {
      setSaveMsg({ type: 'error', text: 'El nombre de usuario debe tener entre 3 y 20 caracteres: letras, números, punto o guion bajo.' });
      return;
    }
    if (!user?.uid) return;
    setSaving(true);
    setSaveMsg({ type: '', text: '' });
    try {
      await setDoc(fsDoc(getFirestore(), 'users', user.uid), {
        nombre: form.nombre.trim(),
        username,
        oposiciones: form.oposiciones,
        tiempoExamen: form.tiempoExamen,
        horasEstudio: form.horasEstudio,
      }, { merge: true });
      await fetchUserProfileData();
      setEditData(false);
      setSaveMsg({ type: 'success', text: 'Datos guardados.' });
    } catch (err) {
      setSaveMsg({ type: 'error', text: 'No se pudieron guardar los datos. Inténtalo de nuevo.' });
    } finally {
      setSaving(false);
    }
  };

  const toggleOposicion = (o) => setForm(f => ({
    ...f,
    oposiciones: f.oposiciones.includes(o) ? f.oposiciones.filter(x => x !== o) : [...f.oposiciones, o],
  }));

  const Chips = ({ options, selected, onPick }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {options.map(o => {
        const on = selected.includes(o);
        return (
          <button key={o} type="button" onClick={() => onPick(o)}
            style={{ padding: '0.45rem 0.8rem', borderRadius: '999px', border: '1px solid ' + (on ? 'rgba(121,134,203,0.6)' : 'rgba(255,255,255,0.12)'), background: on ? 'rgba(121,134,203,0.2)' : 'rgba(255,255,255,0.04)', color: on ? '#c5cae9' : 'rgba(255,255,255,0.55)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
            {o}
          </button>
        );
      })}
    </div>
  );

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
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setCurrentView('selector')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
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

          {photoError && <div style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{photoError}</div>}
          {/* Avatar + email */}
          <div className="opo-card" style={{ padding: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <label style={{ cursor: photoBusy ? 'wait' : 'pointer', opacity: photoBusy ? 0.5 : 1, width: '52px', height: '52px', borderRadius: '50%', flexShrink: 0, position: 'relative', overflow: 'hidden', display: 'block' }} title="Cambiar foto"><div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #283593, #1a237e)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid rgba(255,179,0,0.4)', boxSizing: 'border-box' }}>
              {(photoUrl || userProfileData?.photoURL) ? (
                <img src={photoUrl || userProfileData?.photoURL} alt="Foto de perfil" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.2rem', color: '#FFB300' }}>
                {(userProfileData?.nombre?.[0] || user?.email?.[0])?.toUpperCase()}
              </span>}
            </div><input type="file" accept="image/*" onChange={handlePhotoChange} disabled={photoBusy} style={{ display: 'none' }} /></label>
            <div style={{ flex: 1, minWidth: 0 }}>
              {userProfileData?.nombre && <div style={{ color: 'white', fontWeight: 700, fontFamily: "'Sora', system-ui", fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfileData.nombre}</div>}
              {userProfileData?.username && <div style={{ color: '#9fa8da', fontSize: '0.8rem', fontWeight: 700 }}>@{userProfileData.username}</div>}
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                {!premiumEnabled ? null : isPremium ? <span className="opo-badge opo-badge-gold">✦ Premium</span> : <span className="opo-badge" style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>Acceso limitado</span>}
                {joinDate && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', display: 'flex', alignItems: 'center' }}>Desde {joinDate}</span>}
              </div>
            </div>
          </div>

          {/* Suscripción */}
                    {/* Datos personales */}
          <Section icon={<UserCircle size={15} color="#7986CB" />} title="Datos personales">
            {saveMsg.text && (
              <div style={{ background: saveMsg.type === 'error' ? 'rgba(226,75,74,0.12)' : 'rgba(74,222,128,0.1)', border: '1px solid ' + (saveMsg.type === 'error' ? 'rgba(226,75,74,0.3)' : 'rgba(74,222,128,0.3)'), borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '0.75rem', color: saveMsg.type === 'error' ? '#f87171' : '#4ade80', fontSize: '0.85rem' }}>
                {saveMsg.text}
              </div>
            )}
            {!editData ? (
              <>
                <Row label="Nombre" value={userProfileData?.nombre || '—'} />
                <Row label="Nombre de usuario" value={userProfileData?.username ? '@' + userProfileData.username : '—'} />
                <Row label="Oposiciones" value={(userProfileData?.oposiciones || []).join(', ') || '—'} />
                <Row label="Tiempo para el examen" value={userProfileData?.tiempoExamen || '—'} />
                <Row label="Horas de estudio" value={userProfileData?.horasEstudio || '—'} />
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => { setSaveMsg({ type: '', text: '' }); fillForm(); setEditData(true); }} className="opo-btn-primary"
                  style={{ width: '100%', padding: '0.8rem', borderRadius: '12px', fontSize: '0.9rem', marginTop: '1rem' }}>
                  Editar datos
                </motion.button>
              </>
            ) : (
              <>
                <label style={labelStyle}>Nombre</label>
                <input className="opo-input" value={form.nombre} maxLength={40} onChange={e => setForm({ ...form, nombre: e.target.value })} />
                <label style={labelStyle}>Nombre de usuario</label>
                <input className="opo-input" value={form.username} maxLength={20} placeholder="ej. opositor_2026" onChange={e => setForm({ ...form, username: e.target.value })} />
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem', marginTop: '0.3rem' }}>3–20 caracteres: letras, números, punto o guion bajo.</div>
                <label style={labelStyle}>Oposiciones</label>
                <Chips options={OPOSICIONES} selected={form.oposiciones} onPick={toggleOposicion} />
                <label style={labelStyle}>Tiempo para el examen</label>
                <Chips options={TIEMPOS} selected={[form.tiempoExamen]} onPick={o => setForm({ ...form, tiempoExamen: o })} />
                <label style={labelStyle}>Horas de estudio al día</label>
                <Chips options={HORAS} selected={[form.horasEstudio]} onPick={o => setForm({ ...form, horasEstudio: o })} />
                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.1rem' }}>
                  <motion.button whileTap={{ scale: 0.97 }} disabled={saving} onClick={handleSaveData} className="opo-btn-primary"
                    style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', fontSize: '0.88rem' }}>
                    {saving ? <Loader2 size={16} className="opo-spin" /> : 'Guardar'}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => { setEditData(false); fillForm(); }}
                    style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', fontSize: '0.88rem', background: 'none', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
                    Cancelar
                  </motion.button>
                </div>
              </>
            )}
          </Section>

          {/* Liga semanal */}
          <Section icon={<Award size={15} color="#FFB300" />} title="Liga de esta semana">
            {league === null ? (
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', margin: 0 }}>Cargando…</p>
            ) : league.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', margin: 0 }}>Nadie ha hecho tests esta semana todavía. ¡Sé el primero!</p>
            ) : (() => {
              const myIndex = league.findIndex(r => r.uid === user?.uid);
              const top = league.slice(0, 10);
              const rowStyle = (mine) => ({ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '10px', background: mine ? 'rgba(255,179,0,0.1)' : 'transparent', border: mine ? '1px solid rgba(255,179,0,0.3)' : '1px solid transparent', marginBottom: '0.3rem' });
              const renderRow = (r, i) => {
                const mine = r.uid === user?.uid;
                return (
                  <div key={r.uid} style={rowStyle(mine)}>
                    <span style={{ width: '26px', color: '#FFB300', fontFamily: "'Sora', system-ui", fontWeight: 800 }}>{i + 1}</span>
                    <span style={{ flex: 1, color: mine ? 'white' : 'rgba(255,255,255,0.7)', fontWeight: mine ? 800 : 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mine ? 'Tú' : (r.name || 'Anónimo')}</span>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>{r.tests || 0} tests</span>
                    <span style={{ color: '#86efac', fontWeight: 800, fontFamily: "'Sora', system-ui", fontSize: '0.88rem' }}>{r.correct || 0} ✓</span>
                  </div>
                );
              };
              return (
                <>
                  {top.map(renderRow)}
                  {myIndex >= 10 && (
                    <>
                      <div style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', fontSize: '0.8rem' }}>…</div>
                      {renderRow(league[myIndex], myIndex)}
                    </>
                  )}
                </>
              );
            })()}
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', margin: '0.75rem 0 0', lineHeight: 1.5 }}>
              Se muestra tu nombre de usuario. Si no tienes uno, aparecerás como Anónimo. Se reinicia cada semana.
            </p>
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
              <div style={{ background: passwordMessage.type === 'error' ? 'rgba(226,75,74,0.12)' : 'rgba(74,222,128,0.1)', border: '1px solid ' + (passwordMessage.type === 'error' ? 'rgba(226,75,74,0.3)' : 'rgba(74,222,128,0.3)'), borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '0.75rem', color: passwordMessage.type === 'error' ? '#f87171' : '#4ade80', fontSize: '0.85rem' }}>
                {passwordMessage.text}
              </div>
            )}
            {!pwdConfirm ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPwdConfirm(true)} className="opo-btn-primary"
                style={{ width: '100%', padding: '0.85rem', borderRadius: '12px', fontSize: '0.92rem' }}>
                Cambiar contraseña
              </motion.button>
            ) : (
              <div style={{ background: 'rgba(121,134,203,0.08)', border: '1px solid rgba(121,134,203,0.25)', borderRadius: '14px', padding: '1rem 1.1rem' }}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', lineHeight: 1.6, margin: '0 0 0.9rem' }}>
                  Te enviaremos un enlace a <strong style={{ color: 'white' }}>{user?.email}</strong>. Ábrelo desde este dispositivo para crear una contraseña nueva. Tu contraseña actual seguirá funcionando hasta que la cambies.
                </p>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <motion.button whileTap={{ scale: 0.97 }} disabled={isUpdatingPassword} onClick={async () => { await handleSendPasswordLink(); setPwdConfirm(false); }} className="opo-btn-primary"
                    style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', fontSize: '0.88rem' }}>
                    {isUpdatingPassword ? <Loader2 size={16} className="opo-spin" /> : 'Enviar enlace'}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPwdConfirm(false)}
                    style={{ flex: 1, padding: '0.75rem', borderRadius: '12px', fontSize: '0.88rem', background: 'none', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
                    Cancelar
                  </motion.button>
                </div>
              </div>
            )}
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
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCurrentView('soporte')}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(121,134,203,0.08)', border: '1px solid rgba(121,134,203,0.2)', borderRadius: '12px', padding: '0.85rem 1rem', marginBottom: '0.75rem', cursor: 'pointer', textAlign: 'left', fontFamily: "'Nunito', system-ui" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7986CB" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
              <div>
                <div style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>Preguntas frecuentes</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>Dudas sobre simulacros, cuenta, contraseña y datos</div>
              </div>
            </motion.button>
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
      {cropFile && (
        <AvatarCropper file={cropFile} busy={photoBusy} onCancel={() => setCropFile(null)} onConfirm={handleCropConfirm} />
      )}
      <OpoModal modal={modal} />
      {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
    </>
  );
}
