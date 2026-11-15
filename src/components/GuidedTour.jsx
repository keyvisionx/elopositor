import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X } from 'lucide-react';

export function GuidedTour({ step, totalSteps, onNext, onSkip, onClose }) {
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const steps = [
    {
      target: '[data-tour="convocatoria-cards"]',
      title: '📚 Elige tu oposición',
      description: 'Selecciona la convocatoria que quieres preparar. Puedes cambiar entre ellas cuando quieras.',
      position: 'bottom',
    },
    {
      target: '[data-tour="test-buttons"]',
      title: '⚡ Elige tu tipo de test',
      description: 'Test aleatorio, oficial, por bloques... elige el que necesites en cada momento.',
      position: 'bottom',
    },
    {
      target: '[data-tour="favorites"]',
      title: '⭐ Guarda tus dudosas',
      description: 'Marca las preguntas que te resulten difíciles para repasar después.',
      position: 'bottom',
    },
    {
      target: '[data-tour="bottom-nav"]',
      title: '🗂️ Navega fácilmente',
      description: 'Acceso rápido a tu historial, estadísticas y perfil desde aquí.',
      position: 'top',
    },
    {
      target: '[data-tour="convocatoria-cards"]',
      title: '🎯 ¡Estás listo!',
      description: '¡Elige tu oposición y comienza a estudiar! La constancia es clave para aprobar.',
      position: 'bottom',
    },
  ];

  const currentStep = steps[step];

  // Detectar posición del elemento a resaltar
  useEffect(() => {
    const element = document.querySelector(currentStep.target);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    setPosition({
      top: rect.top + window.scrollY - 8,
      left: rect.left + window.scrollX - 8,
      width: rect.width + 16,
      height: rect.height + 16,
    });

    // Calcular posición del tooltip
    const tooltipWidth = 320;
    const tooltipHeight = 200;
    let x = rect.left + rect.width / 2 - tooltipWidth / 2;
    let y;

    if (currentStep.position === 'bottom') {
      y = rect.bottom + window.scrollY + 16;
    } else {
      y = rect.top + window.scrollY - tooltipHeight - 16;
    }

    // Ajustar si se sale de pantalla
    if (x < 8) x = 8;
    if (x + tooltipWidth > window.innerWidth - 8) {
      x = window.innerWidth - tooltipWidth - 8;
    }

    setTooltipPos({ x, y });
  }, [step, currentStep.target]);

  return (
    <AnimatePresence>
      <motion.div
        key={`tour-${step}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Overlay oscuro */}
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 14, 30, 0.7)',
            zIndex: 8000,
            pointerEvents: 'none',
          }}
        />

        {/* Agujero resaltado (spotlight) */}
        <div
          style={{
            position: 'fixed',
            top: position.top,
            left: position.left,
            width: position.width,
            height: position.height,
            border: '3px solid #FFB300',
            borderRadius: '16px',
            boxShadow: '0 0 0 9999px rgba(10, 14, 30, 0.7)',
            zIndex: 8001,
            pointerEvents: 'none',
            animation: 'pulse-border 2s ease-in-out infinite',
          }}
        />

        {/* Estilos para animación del borde */}
        <style>{`
          @keyframes pulse-border {
            0%, 100% { box-shadow: 0 0 0 9999px rgba(10, 14, 30, 0.7), 0 0 0 3px rgba(255, 179, 0, 0.6); }
            50% { box-shadow: 0 0 0 9999px rgba(10, 14, 30, 0.7), 0 0 0 8px rgba(255, 179, 0, 0.3); }
          }
        `}</style>

        {/* Tooltip con instrucciones */}
        <motion.div
          key={`tooltip-${step}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          style={{
            position: 'fixed',
            left: tooltipPos.x,
            top: tooltipPos.y,
            width: '320px',
            background: '#1a2240',
            border: '1.5px solid rgba(255, 179, 0, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            zIndex: 8002,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* Indicador de paso */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.75rem',
            }}
          >
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#FFB300',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontFamily: "'Sora', system-ui",
              }}
            >
              Paso {step + 1} de {totalSteps}
            </span>
            <div
              style={{
                display: 'flex',
                gap: '0.3rem',
              }}
            >
              {[...Array(totalSteps)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background:
                      i === step ? '#FFB300' : 'rgba(255, 255, 255, 0.15)',
                    transition: 'all 0.3s',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Título */}
          <h3
            style={{
              fontFamily: "'Sora', system-ui",
              fontSize: '1.1rem',
              fontWeight: 800,
              color: 'white',
              margin: '0 0 0.5rem',
              lineHeight: 1.3,
            }}
          >
            {currentStep.title}
          </h3>

          {/* Descripción */}
          <p
            style={{
              fontSize: '0.9rem',
              color: 'rgba(255, 255, 255, 0.6)',
              margin: '0 0 1.5rem',
              lineHeight: 1.6,
              fontFamily: "'Nunito', system-ui",
            }}
          >
            {currentStep.description}
          </p>

          {/* Botones */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'space-between',
            }}
          >
            <button
              onClick={onSkip}
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.4)',
                borderRadius: '10px',
                padding: '0.7rem',
                fontFamily: "'Nunito', system-ui",
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                e.target.style.color = 'rgba(255, 255, 255, 0.4)';
              }}
            >
              Saltar
            </button>
            <button
              onClick={onNext}
              style={{
                flex: 1,
                background: '#FFB300',
                border: 'none',
                color: '#1a1200',
                borderRadius: '10px',
                padding: '0.7rem',
                fontFamily: "'Sora', system-ui",
                fontWeight: 800,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                transition: 'all 0.2s',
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
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
