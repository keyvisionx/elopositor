import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

export function OnboardingModal({ step, totalSteps, onNext, onSkip, onClose }) {
  const steps = [
    {
      emoji: '👋',
      title: '¡Bienvenido a El Opositor!',
      body: 'Tu compañero de estudio para las oposiciones. Practica con preguntas reales, mide tu progreso y llega preparado al examen.',
      highlight: 'Hemos diseñado esta app para que estudies de forma inteligente y efectiva.',
    },
    {
      emoji: '📖',
      title: 'Elige tu oposición',
      body: 'Selecciona la convocatoria que te interesa: Renfe, LogiRAIL, ADIF o cualquier otra que tengamos. Tu progreso se guarda automáticamente.',
      highlight: 'Puedes cambiar entre oposiciones en cualquier momento.',
    },
    {
      emoji: '⚡',
      title: 'Realiza tests inteligentes',
      body: 'Test Aleatorio, por Bloques, Simulacro Oficial, Repaso de Falladas, Modo Flashcard... elige el que necesites en cada momento.',
      highlight: 'El Simulacro Oficial tiene las mismas reglas del examen real.',
    },
    {
      emoji: '📊',
      title: 'Sigue tu progreso',
      body: 'Visualiza tus estadísticas, identifica tus puntos débiles y repasa solo lo que realmente necesitas mejorar.',
      highlight: 'Tu histórico de tests y análisis por tema te ayudarán a enfocarte.',
    },
    {
      emoji: '🎯',
      title: '¡Estás listo!',
      body: 'Accede con Premium y comienza a estudiar. Cada test te acerca más a tu objetivo. ¡A por la plaza!',
      highlight: 'Recuerda: la constancia es clave. Establece tu racha de estudio diaria.',
    },
  ];

  const currentStep = steps[step];

  return (
    <AnimatePresence>
      {step < totalSteps && (
        <motion.div
          key={`onboarding-${step}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(10, 14, 30, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            backdropFilter: 'blur(8px)',
            pointerEvents: 'auto',
          }}
          onClick={onSkip}
        >
          <motion.div
            key={`modal-${step}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#18182a',
              border: '1px solid rgba(121,134,203,0.18)',
              borderRadius: '24px',
              maxWidth: '420px',
              width: '100%',
              padding: '2.5rem 2rem',
              textAlign: 'center',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            }}
          >
            {/* Progreso */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
              <div style={{ flex: 1, height: '3px', background: 'rgba(121,134,203,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  style={{ height: '100%', background: '#FFB300' }}
                />
              </div>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 700, marginLeft: '0.75rem', fontFamily: "'Sora', system-ui" }}>
                {step + 1}/{totalSteps}
              </span>
            </div>

            {/* Emoji animado */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ fontSize: '3.5rem', marginBottom: '1.25rem', lineHeight: 1 }}
            >
              {currentStep.emoji}
            </motion.div>

            {/* Título */}
            <h2 style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.35rem', color: 'white', margin: '0 0 0.75rem', lineHeight: 1.3 }}>
              {currentStep.title}
            </h2>

            {/* Descripción */}
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', lineHeight: 1.65, margin: '0 0 1rem' }}>
              {currentStep.body}
            </p>

            {/* Highlight */}
            <div style={{ background: 'rgba(255,179,0,0.08)', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '2rem' }}>
              <p style={{ color: 'rgba(255,179,0,0.8)', fontSize: '0.82rem', margin: 0, fontStyle: 'italic', fontFamily: "'Nunito', system-ui" }}>
                💡 {currentStep.highlight}
              </p>
            </div>

            {/* Botones */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                onClick={onNext}
                style={{
                  flex: 1,
                  background: '#FFB300',
                  color: '#1a1200',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0.95rem',
                  fontFamily: "'Sora', system-ui",
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#FFC933';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#FFB300';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {step === totalSteps - 1 ? 'Empezar' : 'Siguiente'}
                <ChevronRight size={16} />
              </button>
              {step < totalSteps - 1 && (
                <button
                  onClick={onSkip}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.4)',
                    borderRadius: '12px',
                    padding: '0.95rem',
                    fontFamily: "'Nunito', system-ui",
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    width: 'auto',
                    paddingLeft: '1.5rem',
                    paddingRight: '1.5rem',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.1)';
                    e.target.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.05)';
                    e.target.style.color = 'rgba(255,255,255,0.4)';
                  }}
                >
                  Saltar
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
