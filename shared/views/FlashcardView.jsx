import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OpoModal } from '../components/OpoModal';

export default function FlashcardView({
  currentQuestions, currentQuestionIndex, globalStyles,
  flashcardScore, flashcardRevealed, setFlashcardRevealed,
  setIsFlashcardMode, setCurrentView, setCurrentQuestionIndex,
  setTestResult, setFlashcardScore, modal
}) {
  if (!currentQuestions || currentQuestions.length === 0) return <div>Cargando...</div>;

  const currentQ = currentQuestions[currentQuestionIndex];
  const total = currentQuestions.length;
  const pct = Math.round((currentQuestionIndex / total) * 100);

  const handleFC = (knew) => {
    const newScore = { ...flashcardScore, [knew ? 'knew' : 'didntKnow']: flashcardScore[knew ? 'knew' : 'didntKnow'] + 1 };
    setFlashcardScore(newScore);
    if (currentQuestionIndex < total - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setFlashcardRevealed(false);
    } else {
      setIsFlashcardMode(false);
      const totalKnew = newScore.knew;
      setTestResult({ correct: totalKnew, incorrect: total - totalKnew, blank: 0, rawScore: totalKnew, percentage: Math.round((totalKnew / total) * 100) });
      setCurrentView('results');
    }
  };

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: '2rem' }}>
        <style>{globalStyles}</style>
        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="opo-logo" style={{ gap: '0.4rem' }}>
              <svg viewBox="0 0 48 48" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/><path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/><text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="12" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text></svg>
              <span className="opo-logo-text" style={{ fontSize: '0.9rem' }}>Flashcards</span>
            </div>
            <span className="opo-badge" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)', fontSize: '0.7rem' }}>✓ {flashcardScore.knew}</span>
            <span className="opo-badge" style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)', fontSize: '0.7rem' }}>✗ {flashcardScore.didntKnow}</span>
          </div>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setIsFlashcardMode(false); setCurrentView('menu'); }}
            style={{ background: 'rgba(255,179,0,0.12)', border: '1.5px solid rgba(255,179,0,0.4)', color: '#FFB300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontFamily: "'Sora', system-ui", fontWeight: 700, padding: '0.45rem 0.85rem', borderRadius: '10px' }}>
            <XCircle size={15} /> Salir
          </motion.button>
        </div>

        <div style={{ width: '100%', maxWidth: '760px', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span className="opo-badge opo-badge-blue">{currentQ.bloque}</span>
            <span style={{ color: '#FFB300', fontWeight: 800, fontFamily: "'Sora', system-ui", fontSize: '0.85rem' }}>{currentQuestionIndex + 1}<span style={{ color: 'rgba(255,179,0,0.4)', fontWeight: 600 }}> / {total}</span></span>
          </div>
          <div className="opo-progress-bar"><div className="opo-progress-fill" style={{ width: `${pct}%`, background: '#a78bfa' }} /></div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={currentQuestionIndex + '-' + flashcardRevealed} style={{ width: '100%', maxWidth: '760px' }}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.18 }}>

            <div className="opo-card" style={{ padding: '1.75rem', marginBottom: '0.75rem', border: '1px solid rgba(139,92,246,0.25)', background: 'rgba(139,92,246,0.05)' }}>
              <div style={{ color: 'rgba(167,139,250,0.6)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Pregunta</div>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.55, margin: 0 }}>{currentQ.pregunta}</h2>
            </div>

            {!flashcardRevealed ? (
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setFlashcardRevealed(true)}
                style={{ width: '100%', padding: '1rem', background: 'rgba(139,92,246,0.08)', border: '1.5px dashed rgba(139,92,246,0.3)', borderRadius: '14px', color: '#a78bfa', cursor: 'pointer', fontSize: '0.95rem', fontFamily: "'Nunito', system-ui", fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                Ver respuesta correcta
              </motion.button>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.15 }}>
                <div style={{ background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: '14px', padding: '1.25rem', marginBottom: '0.75rem' }}>
                  <div style={{ color: '#86efac', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckCircle2 size={12} /> Respuesta correcta</div>
                  <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', margin: 0, fontWeight: 600, lineHeight: 1.5 }}>{currentQ.opciones[currentQ.correcta]}</p>
                  {currentQ.explicacion && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', margin: '0.5rem 0 0', lineHeight: 1.5 }}>{currentQ.explicacion}</p>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleFC(false)}
                    style={{ padding: '0.9rem', background: 'rgba(248,113,113,0.1)', border: '1.5px solid rgba(248,113,113,0.3)', borderRadius: '14px', color: '#f87171', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                    <XCircle size={16} /> No lo sabía
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleFC(true)}
                    style={{ padding: '0.9rem', background: 'rgba(74,222,128,0.1)', border: '1.5px solid rgba(74,222,128,0.3)', borderRadius: '14px', color: '#4ade80', cursor: 'pointer', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                    <CheckCircle2 size={16} /> ¡Lo sabía!
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <OpoModal modal={modal} />
    </>
  );
}
