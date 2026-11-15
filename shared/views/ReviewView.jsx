import React, { useEffect, useState } from 'react';
import { ClipboardList, CheckCircle2, XCircle, Star, Home as HomeIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { BottomNav } from '../components/BottomNav';
import { OpoModal } from '../components/OpoModal';

export default function ReviewView({
  currentView, showSearch, setShowSearch, currentQuestions, userAnswers,
  favoriteQuestions, doubtQuestions, globalStyles,
  toggleDoubt, toggleFavorite, setCurrentView, modal
}) {
  const [questions, setQuestions] = useState(null);

  useEffect(() => {
    if (currentQuestions && currentQuestions.length > 0) {
      setQuestions(currentQuestions);
    } else {
      try {
        const stored = localStorage.getItem('currentTestQuestions');
        if (stored) {
          const parsed = JSON.parse(stored);
          setQuestions(parsed);
        }
      } catch (e) {
        console.log('Error cargando preguntas');
      }
    }
  }, [currentQuestions]);

  if (!questions || questions.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexDirection: 'column', gap: '1rem', padding: '2rem' }}>
        <style>{globalStyles}</style>
        <div style={{ fontSize: '2rem' }}>⚠️</div>
        <p>No hay datos de revisión disponibles</p>
        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)' }}>Vuelve a intentar completar un test</p>
        <button onClick={() => setCurrentView('menu')} style={{ padding: '0.75rem 1.5rem', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', marginTop: '1rem' }}>Volver al Panel</button>
      </div>
    );
  }

  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '1rem', paddingBottom: '6rem' }}>
        <style>{globalStyles}</style>

        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '0.5rem', padding: '0 1rem' }}>
          <h2 style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={20} color="#FFB300" /> Revisión
          </h2>
          <button onClick={() => setCurrentView('results')} style={{ padding: '0.6rem 1rem', background: 'rgba(121,134,203,0.15)', color: '#7986CB', border: '1px solid rgba(121,134,203,0.3)', borderRadius: '10px', fontSize: '0.85rem', cursor: 'pointer' }}>
            Volver
          </button>
        </div>

        <div style={{ width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0 1rem' }}>
          {questions.map((q, qIndex) => {
            const uAnswer = userAnswers ? userAnswers[qIndex] : null;
            const isCorrect = uAnswer === q.correcta;
            const isFav = favoriteQuestions && favoriteQuestions.includes(q.id);

            return (
              <div key={qIndex} style={{ background: '#161d35', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '16px', padding: '1.5rem', position: 'relative' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem', paddingRight: '2rem' }}>
                  <span style={{ background: isCorrect ? 'rgba(74,222,128,0.15)' : uAnswer == null ? 'rgba(59,130,246,0.15)' : 'rgba(248,113,113,0.15)', color: isCorrect ? '#4ade80' : uAnswer == null ? '#60a5fa' : '#f87171', fontSize: '0.75rem', fontWeight: 700, padding: '0.4rem 0.8rem', borderRadius: '8px' }}>
                    P{qIndex + 1}{uAnswer == null ? ' (En blanco)' : ''}
                  </span>
                  <span style={{ background: 'rgba(121,134,203,0.15)', color: '#7986CB', fontSize: '0.75rem', fontWeight: 700, padding: '0.4rem 0.8rem', borderRadius: '8px' }}>{q.bloque}</span>
                </div>

                <h3 style={{ color: 'white', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.5 }}>{q.pregunta}</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {q.opciones.map((opt, optIndex) => {
                    const isCorrectOpt = optIndex === q.correcta;
                    const isUserOpt = optIndex === uAnswer;

                    return (
                      <div key={optIndex} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.8rem', borderRadius: '12px', background: isCorrectOpt ? 'rgba(74,222,128,0.08)' : isUserOpt ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.02)', border: isCorrectOpt ? '1px solid rgba(74,222,128,0.3)' : isUserOpt ? '1px solid rgba(248,113,113,0.3)' : '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ minWidth: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '8px', background: isCorrectOpt ? 'rgba(74,222,128,0.2)' : isUserOpt ? 'rgba(248,113,113,0.2)' : 'rgba(255,255,255,0.05)', color: isCorrectOpt ? '#4ade80' : isUserOpt ? '#f87171' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.9rem' }}>
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span style={{ flex: 1, color: 'rgba(255,255,255,0.8)' }}>{opt}</span>
                        {isCorrectOpt && <CheckCircle2 size={18} color="#4ade80" />}
                        {isUserOpt && !isCorrectOpt && <XCircle size={18} color="#f87171" />}
                      </div>
                    );
                  })}
                </div>

                <div style={{ background: 'rgba(40,53,147,0.25)', borderLeft: '3px solid #7986CB', padding: '0.9rem 1rem', borderRadius: '0 8px 8px 0' }}>
                  <div style={{ color: '#7986CB', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.35rem' }}>Explicación</div>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.88rem', margin: 0, lineHeight: 1.6 }}>{q.explicacion}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ width: '100%', maxWidth: '760px', marginTop: '1.5rem', padding: '0 1rem' }}>
          <button onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setCurrentView('menu'); }} style={{ width: '100%', padding: '1rem', background: '#283593', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
            <HomeIcon size={18} /> Volver al Panel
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
