import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

const GAME_MODES = [
  {
    id: 'renfe',
    emoji: '🚂',
    nombre: 'Operador Comercial',
    empresa: 'Renfe Viajeros',
    descripccion: '443 preguntas · 50 niveles',
    estado: 'active',
    color: '#7C3AED',
    colorBg: 'linear-gradient(145deg, rgba(124,58,237,0.38) 0%, rgba(124,58,237,0.16) 100%)',
  },
  {
    id: 'logirail',
    emoji: '🚃',
    nombre: 'Logística & Operaciones',
    empresa: 'LogiRAIL',
    descripccion: '35 preguntas · 50 niveles',
    estado: 'active',
    color: '#0284c7',
    colorBg: 'linear-gradient(145deg, rgba(2,132,199,0.38) 0%, rgba(2,132,199,0.16) 100%)',
  },
  {
    id: 'adif',
    emoji: '🚉',
    nombre: 'Personal Laboral ADIF',
    empresa: 'Adif',
    descripccion: '120 preguntas · 50 niveles',
    estado: 'active',
    color: '#0d9488',
    colorBg: 'linear-gradient(145deg, rgba(13,148,136,0.38) 0%, rgba(13,148,136,0.16) 100%)',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};

export const LevelSelector = ({ globalStyles, setCurrentView, onSelectGameMode }) => {
  return (
    <motion.div
      className="opo-screen"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        minHeight: '100vh',
        background: '#0f1429',
        fontFamily: "'Nunito', system-ui, sans-serif",
        paddingBottom: '6rem',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{globalStyles}</style>

      {/* HEADER */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1.5rem 1.25rem',
        borderBottom: '1px solid rgba(121,134,203,0.1)',
      }}>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => setCurrentView('selector')}
          style={{
            background: 'rgba(121,134,203,0.08)',
            border: 'none',
            color: '#7986CB',
            cursor: 'pointer',
            padding: '0.65rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '10px',
            transition: 'all 0.2s'
          }}
        >
          <ArrowLeft size={22} />
        </motion.button>
        <div>
          <h2 style={{
            fontFamily: "'Sora', system-ui",
            fontSize: '1.3rem',
            fontWeight: 800,
            color: 'white',
            margin: 0,
            marginBottom: '0.2rem'
          }}>
            🎮 Juego de Preguntas
          </h2>
          <p style={{
            fontSize: '0.8rem',
            color: 'rgba(255,255,255,0.5)',
            margin: 0
          }}>
            Desafía tu conocimiento en preguntas rápidas
          </p>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem 1.25rem',
      }}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{
            maxWidth: '600px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.2rem',
          }}
        >
          {GAME_MODES.map((mode, idx) => (
            <motion.button
              key={mode.id}
              variants={itemVariants}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectGameMode(mode.id)}
              style={{
                background: mode.colorBg,
                border: `2px solid ${mode.color}`,
                borderRadius: '20px',
                padding: '1.5rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '1.2rem',
                transition: 'all 0.3s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = `0 12px 32px ${mode.color}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                fontSize: '3rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {mode.emoji}
              </div>
              <div style={{
                flex: 1,
                textAlign: 'left',
              }}>
                <div style={{
                  fontFamily: "'Sora', system-ui",
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'white',
                  marginBottom: '0.3rem',
                }}>
                  {mode.nombre}
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  color: `${mode.color}cc`,
                  marginBottom: '0.4rem',
                  fontWeight: 600,
                }}>
                  {mode.empresa}
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.5)',
                }}>
                  {mode.descripccion}
                </div>
              </div>
              <div style={{
                fontSize: '1.5rem',
                color: mode.color,
                fontWeight: 800,
              }}>
                →
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};
