import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Loader2, Clock, Star, Zap, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award } from 'lucide-react';
import { formatTime } from '../constants';
import { BottomNav } from '../components/BottomNav';

// Sonidos usando Web Audio API
const playSound = (type) => {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    if (type === 'success') {
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, audioContext.currentTime);
      gain.gain.setValueAtTime(0, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } else if (type === 'error') {
      oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1);
      gain.gain.setValueAtTime(0.2, audioContext.currentTime);
      gain.gain.setValueAtTime(0, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } else if (type === 'levelup') {
      for (let i = 0; i < 3; i++) {
        const osc = audioContext.createOscillator();
        const g = audioContext.createGain();
        osc.connect(g);
        g.connect(audioContext.destination);
        osc.frequency.setValueAtTime(600 + i * 200, audioContext.currentTime + i * 0.1);
        g.gain.setValueAtTime(0.2, audioContext.currentTime + i * 0.1);
        g.gain.setValueAtTime(0, audioContext.currentTime + i * 0.1 + 0.15);
        osc.start(audioContext.currentTime + i * 0.1);
        osc.stop(audioContext.currentTime + i * 0.1 + 0.15);
      }
    }
  } catch (e) {
  }
};

export default function TestView({
  currentQuestions, currentQuestionIndex, userAnswers,
  showExplanation, isOfficialMode, timeLeft,
  testTypeInfo, isReviewMode, selectedBlock,
  isSaving, doubtQuestions, favoriteQuestions,
  toggleDoubt, toggleFavorite, handleOptionClick, handleNext, handlePrev,
  showConfirm, setCurrentView, globalStyles
}) {
  if (!currentQuestions || currentQuestions.length === 0) return <div>Cargando...</div>;

  const currentQ = currentQuestions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
  const isCurrentFav = currentQ && currentQ.id && favoriteQuestions?.includes(currentQ.id);
  const [showCelebration, setShowCelebration] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [showComboText, setShowComboText] = useState(false);
  const [gameover, setGameover] = useState(false);

  useEffect(() => {
    if (showExplanation) {
      const isCorrect = userAnswers[currentQuestionIndex] === currentQ?.correcta;
      if (isCorrect) {
        playSound('success');
        setShowCelebration(true);
        setCombo(prev => prev + 1);
        if ((combo + 1) % 5 === 0) {
          setShowComboText(true);
          setTimeout(() => setShowComboText(false), 1500);
          playSound('levelup');
        }
        setTimeout(() => setShowCelebration(false), 1200);
      } else {
        playSound('error');
        const newHearts = hearts - 1;
        setHearts(newHearts);
        setCombo(0);
        if (newHearts <= 0) {
          setGameover(true);
        }
      }
    }
  }, [currentQuestionIndex, showExplanation]);

  if (testTypeInfo === 'level') {
    return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '7rem' }}>
        <style>{globalStyles}</style>

        {/* TOPBAR GAMIFICADO */}
        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '0.5rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.4rem' }}>🎮</span>
            <span className="opo-title" style={{ fontSize: '0.9rem', color: '#FFB300' }}>Quiz</span>
            {testTypeInfo === 'level' && (
              <div style={{ display: 'flex', gap: '0.35rem', marginLeft: '1rem' }}>
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={hearts <= i ? { scale: 0.8, opacity: 0.4 } : {}}
                    style={{ fontSize: '1.1rem', color: hearts > i ? '#ff6b6b' : 'rgba(255,255,255,0.2)' }}
                  >
                    ❤️
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          <motion.div
            className={timeLeft < 120 ? 'opo-timer-warn' : 'opo-timer-ok'}
            animate={timeLeft < 120 ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1.1rem' }}
          >
            <Clock size={16} /> {formatTime(timeLeft)}
          </motion.div>
          <button onClick={async () => { const ok = await showConfirm('¿Salir del test?', 'Se perderá el progreso de este test.', 'exit', 'Sí, salir', 'Seguir'); if (ok) setCurrentView(testTypeInfo === 'level' ? 'level' : 'menu'); }}
            style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '1.2rem' }}>
            ✕
          </button>
        </div>

        {/* COMBO VISUAL */}
        <AnimatePresence>
          {combo > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                width: '100%',
                maxWidth: '760px',
                textAlign: 'center',
                marginBottom: '1rem',
                fontSize: '1rem',
                fontWeight: 800,
                color: combo >= 5 ? '#FFB300' : '#86efac'
              }}
            >
              🔥 {combo} correctas seguidas
              {combo >= 5 && <div style={{ fontSize: '0.9rem', color: '#FFB300', marginTop: '0.25rem' }}>¡+50 XP Bonus!</div>}
            </motion.div>
          )}
        </AnimatePresence>

        {/* GAME OVER MODAL */}
        <AnimatePresence>
          {gameover && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                backdropFilter: 'blur(4px)'
              }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{
                  background: 'linear-gradient(135deg, rgba(248,113,113,0.15) 0%, rgba(239,68,68,0.08) 100%)',
                  border: '2px solid #f87171',
                  borderRadius: '28px',
                  padding: '2.5rem 2rem',
                  textAlign: 'center',
                  maxWidth: '380px'
                }}
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{ fontSize: '4rem', marginBottom: '1.5rem' }}
                >
                  💔
                </motion.div>
                <h2 style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.5rem' }}>Juego Terminado</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', margin: '0 0 2rem', fontSize: '0.95rem' }}>Perdiste todos tus corazones</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
                  {/* Ver Anuncio */}
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setHearts(3);
                      setCombo(0);
                      setGameover(false);
                    }}
                    style={{
                      padding: '1rem 0.75rem',
                      background: 'linear-gradient(135deg, #FFB300 0%, #FFC933 100%)',
                      color: '#1a1200',
                      border: 'none',
                      borderRadius: '16px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(255,179,0,0.3)'
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>📺</span>
                    Ver anuncio
                  </motion.button>

                  {/* Comprar Vidas */}
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCurrentView('paywall')}
                    style={{
                      padding: '1rem 0.75rem',
                      background: 'linear-gradient(135deg, #c084fc 0%, #a855f7 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '16px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(192,132,252,0.3)'
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>💎</span>
                    Comprar vidas
                  </motion.button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                  {/* Revisar Preguntas */}
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setGameover(false);
                      setCurrentView('review');
                    }}
                    style={{
                      padding: '1rem 0.75rem',
                      background: 'rgba(121,134,203,0.15)',
                      color: '#7986CB',
                      border: '2px solid rgba(121,134,203,0.4)',
                      borderRadius: '16px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>📋</span>
                    Revisar
                  </motion.button>

                  {/* Terminar */}
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setHearts(3);
                      setCombo(0);
                      setGameover(false);
                      setCurrentView(testTypeInfo === 'level' ? 'level' : 'menu');
                    }}
                    style={{
                      padding: '1rem 0.75rem',
                      background: 'rgba(248,113,113,0.15)',
                      color: '#f87171',
                      border: '2px solid rgba(248,113,113,0.4)',
                      borderRadius: '16px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>✕</span>
                    Terminar
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PROGRESO GAMIFICADO */}
        <div style={{ width: '100%', maxWidth: '760px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', fontWeight: 700 }}>Pregunta {currentQuestionIndex + 1} de {currentQuestions.length}</span>
            <span style={{ color: '#FFB300', fontSize: '0.9rem', fontWeight: 700 }}>✨ {Math.round(progressPercentage)}%</span>
          </div>
          <div className="opo-progress-bar" style={{
            background: 'rgba(139,92,246,0.2)',
            height: '10px',
            borderRadius: '99px',
            overflow: 'hidden',
            boxShadow: '0 0 12px rgba(192,132,252,0.2)'
          }}>
            <motion.div
              className="opo-progress-fill"
              style={{
                background: 'linear-gradient(90deg, #a78bfa 0%, #c084fc 50%, #a78bfa 100%)',
                height: '100%',
                borderRadius: '99px',
                width: `${progressPercentage}%`,
                transition: 'width 0.4s ease'
              }}
              animate={{ backgroundPosition: ['0% 0%', '100% 0%'] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </div>

        {/* CELEBRACIÓN */}
        <AnimatePresence>
          {showCelebration && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 200 }}
              >
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: 0, opacity: 1, scale: 1 }}
                    animate={{ y: -300, opacity: 0, scale: 0 }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      fontSize: '2rem',
                      pointerEvents: 'none'
                    }}
                  >
                    {['✨', '🎉', '⭐', '🚀'][i % 4]}
                  </motion.div>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* CARD PREGUNTA */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            className="opo-card"
            style={{ width: '100%', maxWidth: '760px', padding: '2rem', marginBottom: '1.5rem', border: '1.5px solid rgba(192,132,252,0.2)', position: 'relative', background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(124,58,237,0.04) 100%)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem', marginBottom: '0.5rem' }}>
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => currentQ?.id && toggleDoubt(currentQ.id)}
                style={{ background: doubtQuestions.includes(currentQ?.id) ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '10px', transition: 'all 0.2s' }}
                title="Marcar como duda">
                <span style={{ fontSize: '1.2rem' }}>❓</span>
              </motion.button>
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => currentQ?.id && toggleFavorite(currentQ.id)}
                style={{ background: isCurrentFav ? 'rgba(255,179,0,0.2)' : 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '10px', transition: 'all 0.2s' }}>
                <span style={{ fontSize: '1.2rem' }}>{isCurrentFav ? '⭐' : '☆'}</span>
              </motion.button>
            </div>
            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.75rem', lineHeight: 1.6, paddingRight: '2.5rem' }}>
              {currentQ?.pregunta || 'Pregunta no disponible'}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {currentQ.opciones.map((opcion, index) => {
                const isCorrect = index === currentQ.correcta;
                const isUserAnswer = index === userAnswers[currentQuestionIndex];

                return (
                  <motion.button
                    key={index}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleOptionClick(index)}
                    disabled={!isOfficialMode && showExplanation}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: !isOfficialMode && showExplanation ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.5rem',
                      fontFamily: "'Nunito', system-ui",
                      fontSize: '1rem',
                      fontWeight: 600,
                      transition: 'all 0.3s ease',
                      opacity: !isOfficialMode && showExplanation && !isCorrect && !isUserAnswer ? 0.4 : 1,
                      width: '100%'
                    }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        background: showExplanation
                          ? (isCorrect ? 'rgba(74,222,128,0.25)' : isUserAnswer ? 'rgba(248,113,113,0.25)' : 'rgba(139,92,246,0.1)')
                          : (isUserAnswer ? 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)' : 'linear-gradient(135deg, rgba(192,132,252,0.4) 0%, rgba(168,107,207,0.3) 100%)'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1.5rem',
                        flexShrink: 0,
                        color: showExplanation
                          ? (isCorrect ? '#4ade80' : isUserAnswer ? '#f87171' : '#c084fc')
                          : (isUserAnswer ? '#ffffff' : '#c084fc'),
                        border: showExplanation
                          ? (isCorrect ? '2.5px solid #4ade80' : isUserAnswer ? '2.5px solid #f87171' : '1.5px solid rgba(192,132,252,0.3)')
                          : (isUserAnswer ? '2.5px solid #a855f7' : '2.5px solid rgba(192,132,252,0.6)'),
                        boxShadow: showExplanation
                          ? (isCorrect ? '0 0 20px rgba(74,222,128,0.3)' : isUserAnswer ? '0 0 20px rgba(248,113,113,0.3)' : 'none')
                          : '0 8px 24px rgba(192,132,252,0.25)'
                      }}
                    >
                      {String.fromCharCode(65 + index)}
                    </motion.div>
                    <motion.span
                      style={{
                        flex: 1,
                        lineHeight: 1.65,
                        textAlign: 'left',
                        color: 'white',
                        fontSize: '1.05rem'
                      }}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      {opcion}
                    </motion.span>
                    {showExplanation && isCorrect && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: '2rem', flexShrink: 0 }}>✓</motion.span>}
                    {showExplanation && isUserAnswer && !isCorrect && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: '2rem', flexShrink: 0 }}>✕</motion.span>}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* EXPLICACIÓN GAMIFICADA */}
        <AnimatePresence>
          {!isOfficialMode && showExplanation && (
            <motion.div
              style={{ width: '100%', maxWidth: '760px', marginBottom: '1.5rem' }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div style={{
                background: userAnswers[currentQuestionIndex] === currentQ.correcta
                  ? 'linear-gradient(135deg, rgba(74,222,128,0.15) 0%, rgba(34,197,94,0.08) 100%)'
                  : 'linear-gradient(135deg, rgba(248,113,113,0.15) 0%, rgba(239,68,68,0.08) 100%)',
                borderLeft: `5px solid ${userAnswers[currentQuestionIndex] === currentQ.correcta ? '#4ade80' : '#f87171'}`,
                borderRadius: '0 16px 16px 0',
                padding: '1.5rem',
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start'
              }}>
                <span style={{ fontSize: '1.8rem', flexShrink: 0 }}>
                  {userAnswers[currentQuestionIndex] === currentQ.correcta ? '🎉' : '📚'}
                </span>
                <div style={{ flex: 1 }}>
                  <div className="opo-title" style={{
                    color: userAnswers[currentQuestionIndex] === currentQ.correcta ? '#86efac' : '#fca5a5',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    marginBottom: '0.6rem'
                  }}>
                    {userAnswers[currentQuestionIndex] === currentQ.correcta ? '¡Correcto! 🎯' : '¡No es esta! 🤔'}
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', margin: 0, lineHeight: 1.7 }}>
                    {currentQ?.explicacion || 'Sin explicación disponible'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTÓN SIGUIENTE GAMIFICADO */}
        {showExplanation && (
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            {!isOfficialMode && showExplanation && userAnswers[currentQuestionIndex] === currentQ?.correcta && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                style={{ padding: '0.75rem 1.25rem', background: 'rgba(74,222,128,0.2)', border: '1px solid rgba(74,222,128,0.4)', borderRadius: '12px', color: '#86efac', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <span style={{ fontSize: '1.2rem' }}>⭐</span> +10 XP
              </motion.div>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              disabled={isSaving}
              style={{
                padding: '1rem 2.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '1.05rem',
                fontWeight: 800,
                borderRadius: '16px',
                border: 'none',
                background: 'linear-gradient(135deg, #FFB300 0%, #FFC933 100%)',
                color: '#1a1200',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                fontFamily: "'Sora', system-ui",
                transition: 'all 0.3s ease',
                minWidth: '180px',
                justifyContent: 'center',
                opacity: isSaving ? 0.6 : 1,
                boxShadow: '0 8px 24px rgba(255,179,0,0.3)'
              }}
            >
              {isSaving ? <><Loader2 size={18} className="opo-spin" /> Guardando...</>
                : currentQuestionIndex < currentQuestions.length - 1
                  ? <><span>Siguiente</span> <ArrowRight size={18} /></>
                  : <><span>Terminar 🏆</span> <Award size={18} /></>
              }
            </motion.button>
          </div>
        )}
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 300 }}>
        <BottomNav
          currentView="test"
          showSearch={false}
          onHome={() => { }}
          onSearch={() => { }}
          onStats={() => { }}
          onProfile={() => { }}
        />
      </div>
    </>
    );
  }

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '7rem' }}>
        <style>{globalStyles}</style>
        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1rem 0' }}>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>Pregunta {currentQuestionIndex + 1} de {currentQuestions.length}</div>
          <motion.div className={timeLeft < 120 ? 'opo-timer-warn' : 'opo-timer-ok'} animate={timeLeft < 120 ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 0.5, repeat: Infinity }}><Clock size={16} /> {formatTime(timeLeft)}</motion.div>
          <button aria-label="Salir del test" onClick={async () => { const ok = await showConfirm('¿Salir del test?', 'Se perderá el progreso de este test.'); if (ok) setCurrentView('menu'); }} style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
        <div style={{ width: '100%', maxWidth: '760px', marginBottom: '2rem' }}>
          <div className="opo-progress-bar"><motion.div className="opo-progress-fill" animate={{ width: `${progressPercentage}%` }} transition={{ duration: 0.3 }} /></div>
        </div>
        <motion.div key={currentQuestionIndex} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ width: '100%', maxWidth: '760px', marginBottom: '1.75rem' }}>
          <div style={{ background: 'rgba(40,53,147,0.25)', border: '1px solid rgba(121,134,203,0.2)', borderRadius: '16px', padding: '1.5rem' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', lineHeight: 1.6, marginBottom: '0.5rem' }}>{currentQ?.bloque && <div style={{ fontSize: '0.8rem', color: '#7986CB', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>{currentQ.bloque}</div>}{currentQ?.pregunta}</div>
          </div>
        </motion.div>
        <motion.div style={{ width: '100%', maxWidth: '760px', marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }} variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }} initial="hidden" animate="visible">
          {currentQ?.opciones?.map((opcion, index) => { const isCorrect = index === currentQ?.correcta; const isUserAnswer = userAnswers[currentQuestionIndex] === index; const showResult = showExplanation; return (<motion.button key={index} onClick={() => !showExplanation && handleOptionClick(index)} disabled={showExplanation} variants={{ hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } }} style={{ width: '100%', padding: '1rem 1.25rem', textAlign: 'left', borderRadius: '12px', border: showResult ? (isCorrect ? '1.5px solid #4ade80' : isUserAnswer ? '1.5px solid #f87171' : '1.5px solid rgba(121,134,203,0.2)') : '1.5px solid rgba(121,134,203,0.2)', background: showResult ? (isCorrect ? 'rgba(74,222,128,0.1)' : isUserAnswer ? 'rgba(248,113,113,0.1)' : 'rgba(40,53,147,0.15)') : isUserAnswer ? 'rgba(40,53,147,0.35)' : 'rgba(40,53,147,0.15)', color: showResult ? (isCorrect ? '#86efac' : isUserAnswer ? '#fca5a5' : 'rgba(255,255,255,0.8)') : isUserAnswer ? 'white' : 'rgba(255,255,255,0.8)', cursor: showExplanation ? 'default' : 'pointer', fontFamily: "'Nunito', system-ui", fontSize: '0.95rem', fontWeight: isUserAnswer ? 700 : 500, display: 'flex', alignItems: 'flex-start', gap: '0.75rem', transition: 'all 0.18s' }}><span style={{ width: '28px', height: '28px', minWidth: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800, background: showResult ? (isCorrect ? 'rgba(74,222,128,0.2)' : isUserAnswer ? 'rgba(248,113,113,0.2)' : 'rgba(121,134,203,0.2)') : isUserAnswer ? '#283593' : 'rgba(121,134,203,0.2)', color: showResult ? (isCorrect ? '#4ade80' : isUserAnswer ? '#f87171' : '#7986CB') : isUserAnswer ? 'white' : '#7986CB', fontFamily: "'Sora', system-ui" }}>{String.fromCharCode(65 + index)}</span><span style={{ flex: 1 }}>{opcion}</span>{showExplanation && isCorrect && <CheckCircle2 size={18} color="#4ade80" />}{showExplanation && isUserAnswer && !isCorrect && <XCircle size={18} color="#f87171" />}</motion.button>); })}
        </motion.div>
        <AnimatePresence>{!isOfficialMode && showExplanation && (<motion.div style={{ width: '100%', maxWidth: '760px', marginBottom: '1.75rem' }} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}><div style={{ background: userAnswers[currentQuestionIndex] === currentQ?.correcta ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', border: `1.5px solid ${userAnswers[currentQuestionIndex] === currentQ?.correcta ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}`, borderRadius: '12px', padding: '1.25rem' }}><div style={{ color: userAnswers[currentQuestionIndex] === currentQ?.correcta ? '#86efac' : '#fca5a5', fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>{userAnswers[currentQuestionIndex] === currentQ?.correcta ? '✓ Correcto' : '✕ Incorrecto'}</div><p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', margin: 0, lineHeight: 1.7 }}>{currentQ?.explicacion || 'Sin explicación disponible'}</p>{currentQ?.fuente?.url && (<a href={currentQ.fuente.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '0.75rem', color: '#9fa8da', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'underline' }}>📄 Fuente oficial: {currentQ.fuente.texto || 'ver norma'}</a>)}</div></motion.div>)}</AnimatePresence>
        {showExplanation && (<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '760px', display: 'flex', gap: '0.75rem', marginBottom: '1rem', justifyContent: 'center' }}><button onClick={() => toggleFavorite(currentQ?.id)} style={{ padding: '0.75rem 1.25rem', background: isCurrentFav ? 'rgba(255,179,0,0.2)' : 'rgba(255,179,0,0.1)', border: `1.5px solid ${isCurrentFav ? 'rgba(255,179,0,0.5)' : 'rgba(255,179,0,0.2)'}`, borderRadius: '10px', color: '#FFB300', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }}><Star size={16} fill={isCurrentFav ? '#FFB300' : 'none'} /> Favorita</button><button onClick={() => toggleDoubt(currentQ?.id)} style={{ padding: '0.75rem 1.25rem', background: doubtQuestions?.includes(currentQ?.id) ? 'rgba(255,179,0,0.2)' : 'rgba(255,179,0,0.1)', border: `1.5px solid ${doubtQuestions?.includes(currentQ?.id) ? 'rgba(255,179,0,0.5)' : 'rgba(255,179,0,0.2)'}`, borderRadius: '10px', color: '#FFB300', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }}><Zap size={16} fill={doubtQuestions?.includes(currentQ?.id) ? '#FFB300' : 'none'} /> Duda</button></motion.div>)}
        {isOfficialMode && (
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button onClick={handlePrev} disabled={isSaving || currentQuestionIndex === 0} style={{ flex: 1, padding: '0.9rem', borderRadius: '12px', border: '1px solid rgba(121,134,203,0.35)', background: 'rgba(121,134,203,0.12)', color: currentQuestionIndex === 0 ? 'rgba(255,255,255,0.25)' : 'white', fontWeight: 800, fontSize: '0.95rem', cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer' }}>← Anterior</button>
            <button onClick={handleNext} disabled={isSaving} style={{ flex: 1, padding: '0.9rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #FFB300 0%, #FFC933 100%)', color: '#0f1429', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer' }}>{currentQuestionIndex < currentQuestions.length - 1 ? 'Siguiente →' : 'Finalizar'}</button>
          </div>
        )}
        {isOfficialMode && (
          <>
            <div style={{ height: '90px' }} />
            <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 60, padding: '0.75rem 1rem', background: 'rgba(15,20,41,0.97)', borderTop: '1px solid rgba(121,134,203,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <button onClick={handlePrev} disabled={isSaving || currentQuestionIndex === 0} style={{ padding: '0.8rem 1.1rem', borderRadius: '12px', border: '1px solid rgba(121,134,203,0.35)', background: 'rgba(121,134,203,0.12)', color: currentQuestionIndex === 0 ? 'rgba(255,255,255,0.25)' : 'white', fontWeight: 800, fontSize: '0.95rem', cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer' }}>
                ← Anterior
              </button>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', fontWeight: 700 }}>{currentQuestionIndex + 1} / {currentQuestions.length}</span>
              <button onClick={handleNext} disabled={isSaving} style={{ padding: '0.8rem 1.6rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #FFB300 0%, #FFC933 100%)', color: '#0f1429', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer' }}>
                {currentQuestionIndex < currentQuestions.length - 1 ? 'Siguiente →' : 'Finalizar'}
              </button>
            </div>
          </>
        )}
        {showExplanation && (<motion.button whileTap={{ scale: 0.95 }} onClick={handleNext} disabled={isSaving} style={{ padding: '1rem 2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1rem', fontWeight: 800, borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', color: 'white', cursor: isSaving ? 'not-allowed' : 'pointer', fontFamily: "'Sora', system-ui", transition: 'all 0.3s ease', minWidth: '160px', justifyContent: 'center', opacity: isSaving ? 0.6 : 1 }}>{isSaving ? <><Loader2 size={18} className="opo-spin" /> Guardando...</> : currentQuestionIndex < currentQuestions.length - 1 ? <><span>Siguiente</span> <ArrowRight size={18} /></> : <><span>Terminar</span> <Award size={18} /></>}</motion.button>)}
      </div>
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 300 }}>
        <BottomNav currentView="test" showSearch={false} onHome={() => { }} onSearch={() => { }} onStats={() => { }} onProfile={() => { }} />
      </div>
    </>
  );
}
