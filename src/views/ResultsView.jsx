import React, { useEffect, useState } from 'react';
import { Award, Clock, ClipboardList, RotateCcw, Home as HomeIcon, Share2, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatTime, TEST_DURATION_SECONDS } from '../constants';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';

export default function ResultsView({
  currentView, showSearch, setShowSearch, currentQuestions, testResult, isOfficialMode, timeLeft,
  testTypeInfo, userAnswers, globalStyles, shareResult, startOfficialTest, startFailedTest,
  startFavoritesTest, startDoubtTest, startPsicoTest, startNewTest, setCurrentView, modal
}) {
  const actualTestLength = currentQuestions?.length || 0;
  if (!currentQuestions || !userAnswers || currentQuestions.length !== userAnswers.length) {
    return <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>Error: Datos del test inconsistentes. Vuelve al menú e intenta de nuevo.</div>;
  }
  const passed = testResult.percentage >= 50;
  const durationUsed = (isOfficialMode ? 90 * 60 : TEST_DURATION_SECONDS) - timeLeft;
  // Confeti solo si se aprueba (50 % o más)
  const [showConfetti, setShowConfetti] = useState(testResult.percentage >= 50);
  const xpGained = Math.round((testResult.percentage / 100) * 100);
  const bonus = testResult.percentage === 100 ? 50 : testResult.percentage >= 80 ? 25 : 0;

  useEffect(() => {
    setTimeout(() => setShowConfetti(false), 3000);
  }, []);

  return (
    <>
      {/* CONFETI ÉPICO */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 100 }}
          >
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: 0, opacity: 1, x: 0, rotate: 0 }}
                animate={{ y: -400, opacity: 0, x: (Math.random() - 0.5) * 400, rotate: 360 }}
                transition={{ duration: 2.5, delay: i * 0.05 }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  fontSize: '2rem',
                  pointerEvents: 'none'
                }}
              >
                {['✨', '🎉', '⭐', '🚀', '🎯', '💫'][i % 6]}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: '1rem', paddingRight: '1rem', paddingBottom: '6rem' }}>
        <style>{globalStyles}</style>
        <motion.div
          className="opo-card"
          style={{ maxWidth: '460px', width: '100%', overflow: 'hidden' }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div style={{ background: passed ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', borderBottom: `1px solid ${passed ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`, padding: '2.5rem 2rem', textAlign: 'center' }}>
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 18 }}
            >
              <Award size={64} color={passed ? '#4ade80' : '#f87171'} style={{ marginBottom: '1rem' }} />
            </motion.div>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem' }}>
              {isOfficialMode ? 'Simulacro Finalizado' : 'Test Finalizado'}
            </h2>
            <p style={{ color: passed ? '#86efac' : '#f87171', fontWeight: 700, fontSize: '1rem', margin: 0 }}>
              {passed ? '¡Prueba Superada!' : 'Prueba No Superada'}
            </p>
          </div>
          <div style={{ padding: '2rem' }}>
            {isOfficialMode && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.6rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Aciertos', value: testResult.correct, color: '#86efac', bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.2)' },
                  { label: 'Fallos', value: testResult.incorrect, color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
                  { label: 'Blancos', value: testResult.blank, color: 'rgba(255,255,255,0.5)', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)' },
                ].map((s, i) => (
                  <motion.div
                    key={i}
                    style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '12px', padding: '0.75rem', textAlign: 'center' }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.25 }}
                  >
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                    <div className="opo-title" style={{ color: s.color, fontSize: '1.6rem', fontWeight: 800 }}>{s.value}</div>
                  </motion.div>
                ))}
              </div>
            )}

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <motion.div
                className="opo-title"
                style={{ color: '#FFB300', fontSize: '4rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em' }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 14 }}
              >
                {testResult.percentage}<span style={{ fontSize: '2rem', color: 'rgba(255,179,0,0.5)' }}>%</span>
              </motion.div>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {isOfficialMode ? `Puntuación: ${testResult.rawScore.toFixed(2)} / ${actualTestLength}` : `Aciertos: ${testResult.correct} / ${actualTestLength}`}
              </p>
            </div>

            {/* XP Y BONUS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <motion.div
                style={{
                  background: 'linear-gradient(135deg, rgba(167,139,250,0.15) 0%, rgba(139,92,246,0.08) 100%)',
                  border: '1.5px solid rgba(167,139,250,0.3)',
                  borderRadius: '14px',
                  padding: '1rem',
                  textAlign: 'center'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem' }}>XP GANADO</div>
                <motion.div
                  style={{ color: '#c084fc', fontSize: '1.8rem', fontWeight: 800 }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: 'spring' }}
                >
                  +{xpGained}
                </motion.div>
              </motion.div>
              {bonus > 0 && (
                <motion.div
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,179,0,0.15) 0%, rgba(251,191,36,0.08) 100%)',
                    border: '1.5px solid rgba(255,179,0,0.3)',
                    borderRadius: '14px',
                    padding: '1rem',
                    textAlign: 'center'
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem' }}>BONUS 🎯</div>
                  <motion.div
                    style={{ color: '#FFB300', fontSize: '1.8rem', fontWeight: 800 }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8, type: 'spring' }}
                  >
                    +{bonus}
                  </motion.div>
                </motion.div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                <Clock size={13} /> Tiempo: {formatTime(durationUsed)}
              </div>
            </div>

            {/* Desglose por bloque */}
            {(() => {
              const bd = {};
              currentQuestions.forEach((q, idx) => {
                if (!bd[q.bloque]) bd[q.bloque] = { total: 0, correct: 0 };
                bd[q.bloque].total++;
                if (userAnswers[idx] === q.correcta) bd[q.bloque].correct++;
              });
              const blocks = Object.entries(bd).map(([n, s]) => ({ n, pct: Math.round((s.correct/s.total)*100), ...s })).sort((a,b) => a.pct - b.pct);
              if (blocks.length < 2) return null;
              const worst = blocks[0];
              return (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Por bloque</div>
                  {blocks.map((b, i) => (
                    <motion.div key={b.n} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.15rem' }}>
                        <span style={{ color: 'rgba(255,255,255,0.5)', maxWidth: '78%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.n}</span>
                        <span style={{ color: b.pct >= 50 ? '#86efac' : '#f87171', fontWeight: 700, fontFamily: "'Sora', system-ui" }}>{b.pct}%</span>
                      </div>
                      <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.45rem' }}>
                        <motion.div style={{ height: '100%', borderRadius: '99px', background: b.pct >= 50 ? '#4ade80' : '#f87171' }} initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ duration: 0.6, delay: 0.5 + i * 0.06 }} />
                      </div>
                    </motion.div>
                  ))}
                  {worst.pct < 50 && <div style={{ background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: '10px', padding: '0.55rem 0.75rem', fontSize: '0.73rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.4 }}>💡 Más flojo: <strong style={{ color: '#fca5a5' }}>{worst.n}</strong> ({worst.pct}%). ¡Repásalo!</div>}
                </div>
              );
            })()}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <motion.button whileTap={{ scale: 0.97 }} onClick={isOfficialMode ? startOfficialTest : (testTypeInfo === 'failed' ? startFailedTest : (testTypeInfo === 'favorites' ? startFavoritesTest : testTypeInfo === 'doubts' ? startDoubtTest : testTypeInfo === 'psico' ? startPsicoTest : startNewTest))}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #FFB300 0%, #FFC933 100%)',
                  color: '#1a1200',
                  border: 'none',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontFamily: "'Sora', system-ui",
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  boxShadow: '0 8px 24px rgba(255,179,0,0.3)',
                  transition: 'all 0.3s ease'
                }}>
                <RotateCcw size={18} /> Jugar de nuevo
              </motion.button>

              <motion.button whileTap={{ scale: 0.97 }} onClick={shareResult}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  borderRadius: '14px',
                  background: 'rgba(139,92,246,0.15)',
                  border: '2px solid rgba(192,132,252,0.4)',
                  color: '#c084fc',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontFamily: "'Sora', system-ui",
                  fontWeight: 700,
                  transition: 'all 0.3s ease'
                }}>
                <Share2 size={17} /> Compartir 🎉
              </motion.button>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('review'); }}
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.7)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontFamily: "'Nunito', system-ui",
                    fontWeight: 700,
                    transition: 'all 0.3s ease'
                  }}>
                  <ClipboardList size={16} /> Revisar
                </motion.button>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCurrentView('menu')}
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.7)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontFamily: "'Nunito', system-ui",
                    fontWeight: 700,
                    transition: 'all 0.3s ease'
                  }}>
                  <HomeIcon size={16} /> Panel
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      <BottomNav
        currentView={currentView}
        showSearch={showSearch}
        onHome={() => setCurrentView('selector')}
        onSearch={() => setShowSearch(true)}
        onStats={() => setCurrentView('history')}
        onProfile={() => setCurrentView('profile')}
      />
      <OpoModal modal={modal} />
    </>
  );
}
