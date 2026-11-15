import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Award, Target, Star, LogOut, Clock, Filter, BookMarked, ArrowRight, Lock, ArrowLeft
} from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';
import { TEST_LENGTH, RENFE_EXAM_DATE } from '../constants';

export const MenuView = ({
  globalStyles,
  modal,
  testHistory,
  failedQuestions,
  favoriteQuestions,
  doubtQuestions,
  allQuestions,
  selectedBlock,
  setSelectedBlock,
  availableBlocks,
  convocatoria,
  isAdifPuesto,
  isPremium,
  userProfileData,
  user,
  streak,
  showSearch,
  setShowSearch,
  searchQuery,
  setSearchQuery,
  currentView,
  setCurrentView,
  startOfficialTest,
  startPsicoTest,
  startNewTest,
  startFailedTest,
  startFavoritesTest,
  startDoubtTest,
  startFlashcardTest,
  handleLogout,
  pwaInstallEvent,
  setPwaInstallEvent,
  streakToast,
}) => {
  const totalTests = testHistory.length;
  const avgScore = totalTests > 0 ? Math.round(testHistory.reduce((acc, curr) => acc + curr.percentage, 0) / totalTests) : 0;
  const passedTests = testHistory.filter(t => t.percentage >= 50).length;
  const availableForSelected = selectedBlock === 'Todos' ? allQuestions.length : allQuestions.filter(q => q.bloque === selectedBlock).length;

  // Countdown al examen
  const today = new Date();
  const daysLeft = Math.max(0, Math.ceil((RENFE_EXAM_DATE - today) / (1000 * 60 * 60 * 24)));

  // Nivel de preparación
  const questionsAttempted = testHistory.reduce((sum, t) => sum + (t.total || 0), 0);
  const totalQ = allQuestions.length || 1;
  const seenPct = Math.min(100, Math.round((questionsAttempted / (totalQ * 3)) * 100));
  const prepScore = Math.round((seenPct * 0.4) + (avgScore * 0.6));

  // Nombre del usuario
  const userName = userProfileData?.nombre || user?.email?.split('@')[0] || 'Opositor';

  // Mensaje motivador dinámico
  const lastStudy = localStorage.getItem('opo_last_study');
  const daysSinceStudy = (() => {
    if (!lastStudy) return 99;
    try {
      const lastDate = new Date(lastStudy);
      if (isNaN(lastDate.getTime())) return 99;
      return Math.floor((new Date() - lastDate) / (1000 * 60 * 60 * 24));
    } catch (e) {
      return 99;
    }
  })();
  const motivationalMsg = (() => {
    if (totalTests === 0) return { text: '¡Empieza hoy tu preparación! Cada pregunta cuenta. 💪', color: '#7986CB' };
    if (daysSinceStudy >= 3) return { text: `Llevas ${daysSinceStudy} días sin estudiar. ¡Hoy es el día! 🔥`, color: '#f87171' };
    if (daysSinceStudy >= 1) return { text: 'Ayer no estudiaste. ¡Mantén el ritmo para la OPE! ⚡', color: '#FFB300' };
    if (avgScore >= 70) return { text: '¡Excelente nivel! Sigue así y la plaza es tuya. 🏆', color: '#4ade80' };
    if (avgScore >= 50) return { text: `Aprobando con ${avgScore}%. ¡Sube ese porcentaje! 📈`, color: '#86efac' };
    return { text: `${avgScore}% de media. Repasa las falladas y mejorarás rápido. 📚`, color: '#fbbf24' };
  })();

  // Datos de gráfico semanal
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toDateString();
    const dayTests = testHistory.filter(t => new Date(t.date).toDateString() === dateStr);
    const dayAvg = dayTests.length > 0 ? Math.round(dayTests.reduce((s, t) => s + t.percentage, 0) / dayTests.length) : 0;
    return {
      day: d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''),
      count: dayTests.length,
      avg: dayAvg,
      isToday: dateStr === new Date().toDateString(),
    };
  });
  const maxCount = Math.max(1, ...last7Days.map(d => d.count));

  // Search results
  const searchResults = searchQuery.trim().length >= 2
    ? allQuestions.filter(q =>
        q.pregunta.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (q.bloque && q.bloque.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 30)
    : [];

  return (
    <>
      <motion.div
        className="opo-screen"
        style={{ display: 'flex', justifyContent: 'center', paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingBottom: '5.5rem' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <style>{globalStyles}</style>
        <div style={{ maxWidth: '720px', width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.75rem' }}>

          {/* HEADER MEJORADO */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem',
            borderBottom: '1px solid rgba(121,134,203,0.08)'
          }}>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setCurrentView('selector')} title="Volver"
              style={{ background: 'rgba(121,134,203,0.08)', border: 'none', color: '#7986CB', cursor: 'pointer', padding: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', transition: 'all 0.2s' }}>
              <ArrowLeft size={22} />
            </motion.button>

            <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.15rem', color: 'white', textAlign: 'center', flex: 1, letterSpacing: '-0.01em' }}>
              {convocatoria === 'logirail' ? '🚃 LogiRAIL' : convocatoria === 'adif' ? '🚉 ADIF (Común)' : convocatoria === 'adif-mando' ? '🚉 ADIF Mando' : '🚂 Renfe'}
            </span>

            <motion.button whileTap={{ scale: 0.85 }} onClick={handleLogout} title="Cerrar sesión"
              style={{ background: 'rgba(121,134,203,0.08)', border: 'none', color: '#7986CB', cursor: 'pointer', padding: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', transition: 'all 0.2s' }}>
              <LogOut size={22} />
            </motion.button>
          </div>

          {streak > 0 && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, rgba(255,179,0,0.15) 0%, rgba(255,179,0,0.05) 100%)', border: '1.5px solid rgba(255,179,0,0.4)', borderRadius: '99px', padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: 700, color: '#FFB300', boxShadow: '0 4px 12px rgba(255,179,0,0.15)' }}>
                <span style={{ fontSize: '1.1rem', animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>🔥</span>
                {streak} {streak === 1 ? 'día' : 'días'} de racha
              </span>
            </motion.div>
          )}

          {convocatoria === 'renfe' && (
            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '0.7rem 0.9rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                  <Clock size={12} color="#FFB300" />
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Examen estimado</span>
                </div>
                <div style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.1rem', color: daysLeft < 30 ? '#f87171' : '#FFB300', lineHeight: 1 }}>
                  {daysLeft} <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>días</span>
                </div>
              </div>
              <div style={{ flex: 2, minWidth: '160px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tu preparación</span>
                  <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.78rem', color: prepScore >= 70 ? '#86efac' : prepScore >= 40 ? '#FFB300' : '#f87171' }}>{prepScore}%</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                  <motion.div
                    style={{ height: '100%', borderRadius: '99px', background: prepScore >= 70 ? '#4ade80' : prepScore >= 40 ? '#FFB300' : '#f87171' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${prepScore}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* BÚSQUEDA */}
          <AnimatePresence>
            {showSearch && (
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
                    ) : searchResults.length === 0 ? (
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
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PROGRESO CIRCULAR Y STATS GAMIFICADO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            style={{
              background: `linear-gradient(135deg, rgba(102,51,153,0.2) 0%, rgba(51,102,153,0.15) 100%)`,
              borderRadius: '32px',
              padding: '2rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.5rem',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Elemento decorativo de fondo */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(255,179,0,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

            {/* Círculo de progreso */}
            <div style={{ position: 'relative', width: 140, height: 140, zIndex: 1 }}>
              <svg viewBox="0 0 140 140" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="60" stroke="rgba(121,134,203,0.2)" strokeWidth="6" fill="none" />
                <motion.circle
                  cx="70"
                  cy="70"
                  r="60"
                  stroke="#FFB300"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${(avgScore / 100) * 2 * Math.PI * 60} ${2 * Math.PI * 60}`}
                  initial={{ strokeDasharray: `0 ${2 * Math.PI * 60}` }}
                  animate={{ strokeDasharray: `${(avgScore / 100) * 2 * Math.PI * 60} ${2 * Math.PI * 60}` }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                <span style={{ fontFamily: "'Sora', system-ui", fontSize: '2.2rem', fontWeight: 900, color: '#FFB300' }}>{avgScore}%</span>
                <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', marginTop: '0.2rem' }}>Media</span>
              </div>
            </div>

            {/* Stats en tres columnas */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem', width: '100%', zIndex: 1 }}>
              {[
                { value: totalTests, label: 'Tests', icon: '📝' },
                { value: passedTests, label: 'Éxitos', icon: '✨' },
                { value: failedQuestions.length, label: 'Pendientes', icon: '⚡' },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  style={{
                    textAlign: 'center',
                    padding: '0.8rem 0.6rem',
                    borderRadius: '16px',
                    background: 'rgba(121,134,203,0.08)',
                  }}
                >
                  <div style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>{s.icon}</div>
                  <span style={{ fontFamily: "'Sora', system-ui", fontSize: '1.4rem', fontWeight: 800, color: 'white', display: 'block' }}>{s.value}</span>
                  <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', marginTop: '0.2rem' }}>{s.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* GRÁFICO SEMANAL LIMPIO */}
          {totalTests > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              style={{
                padding: '1.5rem',
                borderRadius: '24px',
                background: 'rgba(121,134,203,0.06)',
                border: '1px solid rgba(121,134,203,0.15)',
              }}>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.2rem' }}>
                📊 Últimos 7 días
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.35rem', height: '56px' }}>
                {last7Days.map((d, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <motion.div
                      style={{
                        width: '100%',
                        background: d.isToday ? '#FFB300' : d.count > 0 ? '#7986CB' : 'rgba(255,255,255,0.08)',
                        borderRadius: '6px 6px 0 0',
                        minHeight: '6px',
                      }}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: `${Math.max(6, (d.count / maxCount) * 48)}px`, opacity: 1 }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: 'easeOut' }}
                      whileHover={d.count > 0 ? { scaleY: 1.15 } : {}}
                    />
                    <span style={{ fontSize: '0.62rem', color: d.isToday ? '#FFB300' : 'rgba(255,255,255,0.45)', fontWeight: d.isToday ? 700 : 500, textTransform: 'capitalize' }}>{d.day}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* BOTONES PRINCIPALES LIMPIOS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={startOfficialTest}
              disabled={convocatoria === 'logirail' ? allQuestions.length < 20 : isAdifPuesto ? allQuestions.length < 30 : allQuestions.length < 60}
              whileHover={{ transform: 'translateY(-6px)' }}
              style={{
                padding: '1.8rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
                alignItems: 'center',
                borderRadius: '28px',
                fontSize: '0.95rem',
                border: 'none',
                cursor: isPremium ? 'pointer' : 'not-allowed',
                background: isPremium ? '#FFB300' : 'rgba(121,134,203,0.08)',
                color: isPremium ? '#1a1200' : 'rgba(255,255,255,0.4)',
                fontFamily: "'Sora', system-ui",
                fontWeight: 800,
                boxShadow: isPremium ? '0 12px 32px rgba(255,179,0,0.3)' : 'none',
                opacity: !isPremium ? 0.6 : 1,
                transition: 'all 0.3s ease',
              }}
            >
              <Award size={28} />
              <span>Simulacro Oficial</span>
              {!isPremium && <span style={{ fontSize: '0.6rem', fontWeight: 600, opacity: 0.7 }}>🔒 Premium</span>}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={startPsicoTest}
              whileHover={{ transform: 'translateY(-6px)' }}
              style={{
                padding: '1.8rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
                alignItems: 'center',
                borderRadius: '28px',
                fontSize: '0.95rem',
                border: '1.5px solid rgba(124,58,237,0.4)',
                background: 'linear-gradient(145deg, rgba(124,58,237,0.25) 0%, rgba(124,58,237,0.1) 100%)',
                color: 'white',
                cursor: 'pointer',
                fontFamily: "'Sora', system-ui",
                fontWeight: 800,
                boxShadow: '0 8px 24px rgba(124,58,237,0.2)',
                transition: 'all 0.3s ease',
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              <span>Psicotécnico</span>
            </motion.button>
          </div>


          {/* TARJETAS DE ESTUDIO - ESTILO CONVOCATORIASELECTOR */}
          <div data-tour="test-buttons" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.8rem' }}>
            {[
              { onClick: startNewTest, disabled: availableForSelected === 0, emoji: '📚', icon: <BookOpen size={18} />, label: 'Estudio', sub: `${Math.min(availableForSelected, TEST_LENGTH)}`, color: '#7986CB', colorLight: 'rgba(121,134,203,0.25)', colorBorder: 'rgba(121,134,203,0.45)', colorBg: 'linear-gradient(145deg, rgba(121,134,203,0.25) 0%, rgba(121,134,203,0.12) 100%)' },
              { onClick: startFailedTest, disabled: failedQuestions.length === 0, emoji: '⚡', icon: <Target size={18} />, label: 'Falladas', sub: `${failedQuestions.length}`, color: '#dc2626', colorLight: 'rgba(220,38,38,0.3)', colorBorder: 'rgba(220,38,38,0.55)', colorBg: 'linear-gradient(145deg, rgba(220,38,38,0.3) 0%, rgba(220,38,38,0.15) 100%)' },
              { onClick: startFavoritesTest, disabled: favoriteQuestions.length === 0, emoji: '⭐', icon: <Star size={18} />, label: 'Favoritas', sub: `${favoriteQuestions.length}`, color: '#7986CB', colorLight: 'rgba(121,134,203,0.25)', colorBorder: 'rgba(121,134,203,0.45)', colorBg: 'linear-gradient(145deg, rgba(121,134,203,0.25) 0%, rgba(121,134,203,0.12) 100%)' },
              { onClick: startDoubtTest, disabled: doubtQuestions.length === 0, emoji: '❓', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, label: 'Dudosas', sub: `${doubtQuestions.length}`, color: '#7986CB', colorLight: 'rgba(121,134,203,0.25)', colorBorder: 'rgba(121,134,203,0.45)', colorBg: 'linear-gradient(145deg, rgba(121,134,203,0.25) 0%, rgba(121,134,203,0.12) 100%)' },
            ].map((btn, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.95 }}
                onClick={btn.onClick}
                disabled={btn.disabled}
                whileHover={!btn.disabled ? { transform: 'translateY(-4px)' } : {}}
                style={{
                  padding: '1.2rem 1rem',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  borderRadius: '18px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  fontFamily: "'Sora', system-ui",
                  background: btn.disabled ? 'rgba(121,134,203,0.08)' : btn.colorBg,
                  border: btn.disabled ? '1px solid rgba(121,134,203,0.15)' : `1.5px solid ${btn.colorBorder}`,
                  color: btn.disabled ? 'rgba(255,255,255,0.3)' : 'white',
                  cursor: btn.disabled ? 'not-allowed' : 'pointer',
                  opacity: btn.disabled ? 0.5 : 1,
                  boxShadow: btn.disabled ? 'none' : `0 4px 12px ${btn.colorLight}`,
                  transition: 'all 0.3s ease',
                }}
              >
                <div style={{ fontSize: '1.5rem', textAlign: 'left' }}>{btn.emoji}</div>
                <div style={{ textAlign: 'left', fontSize: '0.9rem', lineHeight: 1.1 }}>{btn.label}</div>
                <span style={{ fontSize: '0.7rem', opacity: btn.disabled ? 0.5 : 0.85, fontFamily: "'Nunito', system-ui", fontWeight: 600, textAlign: 'left' }}>{btn.sub} preguntas</span>
              </motion.button>
            ))}
          </div>

          {/* FLASHCARDS */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={startFlashcardTest}
            whileHover={{ transform: 'translateY(-5px)' }}
            style={{
              width: '100%',
              padding: '1.5rem 1.2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              borderRadius: '24px',
              fontSize: '0.9rem',
              fontWeight: 800,
              fontFamily: "'Sora', system-ui",
              background: 'linear-gradient(145deg, rgba(251,191,36,0.25) 0%, rgba(251,191,36,0.12) 100%)',
              border: '1.5px solid rgba(251,191,36,0.45)',
              color: 'white',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(251,191,36,0.15)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            </div>
            <div>Flashcards</div>
          </motion.button>

          {/* FILTRO DE TEMAS MEJORADO */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.6rem' }}>Filtrar por tema</label>
            <select value={selectedBlock} onChange={e => setSelectedBlock(e.target.value)}
              className="opo-input" style={{ width: '100%', padding: '0.95rem 1.2rem', borderRadius: '18px', background: 'rgba(121,134,203,0.08)', border: '1px solid rgba(121,134,203,0.2)', color: 'white', fontFamily: "'Sora', system-ui", fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
              {availableBlocks.map(block => (
                <option key={block} value={block}>
                  {block === 'Todos' ? 'Todos los temas' : block}
                </option>
              ))}
            </select>
          </motion.div>

          {/* ACCESO PREMIUM */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentView('premium')}
            whileHover={{ transform: 'translateY(-4px)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            style={{
              width: '100%',
              padding: '1.3rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              borderRadius: '24px',
              fontSize: '0.95rem',
              fontWeight: 800,
              fontFamily: "'Sora', system-ui",
              background: 'linear-gradient(135deg, rgba(255,179,0,0.2) 0%, rgba(255,107,107,0.2) 100%)',
              border: '1.5px solid rgba(255,179,0,0.4)',
              color: 'white',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255,179,0,0.15)',
              transition: 'all 0.3s ease',
            }}
          >
            <Star size={20} style={{ color: '#FFB300' }} /> Descargar App - Acceso Premium
          </motion.button>

          {/* ACCIONES EXTRA */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentView('resources')}
            whileHover={{ transform: 'translateY(-4px)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              width: '100%',
              padding: '1.3rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              borderRadius: '24px',
              fontSize: '0.95rem',
              fontWeight: 800,
              fontFamily: "'Sora', system-ui",
              background: 'rgba(121,134,203,0.1)',
              border: '1.5px solid rgba(121,134,203,0.3)',
              color: 'white',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(121,134,203,0.15)',
              transition: 'all 0.3s ease',
            }}
          >
            <BookMarked size={20} /> Recursos y Temario
          </motion.button>
          {pwaInstallEvent && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              whileHover={{ transform: 'translateY(-4px)' }}
              onClick={async () => { pwaInstallEvent.prompt(); const { outcome } = await pwaInstallEvent.userChoice; if (outcome === 'accepted') setPwaInstallEvent(null); }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              style={{
                width: '100%',
                padding: '1.3rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                borderRadius: '24px',
                fontSize: '0.95rem',
                fontWeight: 800,
                fontFamily: "'Sora', system-ui",
                background: '#FFB300',
                border: 'none',
                color: '#1a1200',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(255,179,0,0.25)',
                transition: 'all 0.3s ease',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Descargar App
            </motion.button>
          )}
        </div>
      </motion.div>
      <BottomNav
        currentView={currentView}
        showSearch={showSearch}
        onHome={() => setCurrentView('selector')}
        onSearch={() => setShowSearch(true)}
        onStats={() => setCurrentView('level')}
        onProfile={() => setCurrentView('profile')}
      />
      <OpoModal modal={modal} />
      {streakToast && <div className="opo-streak-toast">🔥 {streakToast.days} {streakToast.days === 1 ? "día" : "días"} de racha!</div>}
    </>
  );
};
