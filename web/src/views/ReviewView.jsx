import React from 'react';
import { ClipboardList, CheckCircle2, XCircle, Star, Home as HomeIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';

export default function ReviewView({
  currentView, showSearch, setShowSearch, currentQuestions, userAnswers,
  favoriteQuestions, doubtQuestions, globalStyles, topOffset,
  toggleDoubt, toggleFavorite, setCurrentView, modal
}) {
  if (!currentQuestions || currentQuestions.length === 0) return <div>Cargando...</div>;

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '1.25rem', paddingBottom: '6rem' }}>
        <style>{globalStyles}</style>
        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem',
          position: 'sticky',
          top: `calc(${topOffset} + env(safe-area-inset-top, 0px) + 0.75rem)`,
          zIndex: 10, background: '#0f1429', padding: '0.5rem 0' }}>
          <h2 className="opo-title" style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={20} color="#FFB300" /> Revisión del Examen
          </h2>
          <button onClick={() => setCurrentView('results')} className="opo-btn-outline" style={{ padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', borderRadius: '10px' }}>
            Volver a Nota
          </button>
        </div>

        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {currentQuestions.map((q, qIndex) => {
            const uAnswer = userAnswers[qIndex];
            const isCorrect = uAnswer === q.correcta;
            const isFav = favoriteQuestions.includes(q.id);
            return (
              <div key={qIndex} className="opo-card" style={{ padding: '1.5rem', border: isFav ? '1px solid rgba(255,179,0,0.35)' : '1px solid rgba(121,134,203,0.18)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.3rem' }}>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleDoubt(q.id)}
                    style={{ background: doubtQuestions.includes(q.id) ? 'rgba(251,191,36,0.12)' : 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', borderRadius: '6px' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={doubtQuestions.includes(q.id) ? '#fbbf24' : 'rgba(255,255,255,0.2)'} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleFavorite(q.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}>
                    <Star size={18} fill={isFav ? '#FFB300' : 'none'} color={isFav ? '#FFB300' : 'rgba(255,255,255,0.2)'} />
                  </motion.button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem', paddingRight: '2rem' }}>
                  <span className={`opo-badge ${isCorrect ? 'opo-badge-green' : uAnswer == null ? 'opo-badge-blue' : 'opo-badge-red'}`}>
                    Pregunta {qIndex + 1}{uAnswer == null ? ' — En blanco' : ''}
                  </span>
                  <span className="opo-badge opo-badge-blue">{q.bloque}</span>
                </div>
                <h3 className="opo-title" style={{ color: 'white', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.5 }}>{q.pregunta}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {q.opciones.map((opt, optIndex) => {
                    const isCorrectOpt = optIndex === q.correcta;
                    const isUserOpt = optIndex === uAnswer;
                    return (
                      <div key={optIndex} className={`opo-answer-btn ${isCorrectOpt ? 'correct' : isUserOpt ? 'incorrect' : 'disabled'}`} style={{ cursor: 'default' }}>
                        <span className="opo-letter" style={isCorrectOpt ? { background: 'rgba(74,222,128,0.2)', color: '#4ade80' } : isUserOpt ? { background: 'rgba(248,113,113,0.2)', color: '#f87171' } : {}}>
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {isCorrectOpt && <CheckCircle2 size={18} color="#4ade80" />}
                        {isUserOpt && !isCorrectOpt && <XCircle size={18} color="#f87171" />}
                      </div>
                    );
                  })}
                </div>
                <div style={{ background: 'rgba(40,53,147,0.25)', borderLeft: '3px solid #7986CB', padding: '0.9rem 1rem', borderRadius: '0 10px 10px 0' }}>
                  <div style={{ color: '#7986CB', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.35rem' }}>Explicación</div>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.88rem', margin: 0, lineHeight: 1.6 }}>{q.explicacion}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ width: '100%', maxWidth: '760px', marginTop: '1.5rem' }}>
          <button onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('menu'); }}
            className="opo-btn-primary" style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem', borderRadius: '14px' }}>
            <HomeIcon size={18} /> Terminar Revisión y Volver al Panel
          </button>
        </div>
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
