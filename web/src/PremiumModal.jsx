import React from 'react';
import { X, Smartphone, Check, Zap, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PremiumModal({ onClose, featureName = 'esta función' }) {
  const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.leo.elopositor';

  const features = [
    { icon: <Zap size={18} color="#FFB300" />, text: 'Simulacros Oficiales completos' },
    { icon: <BarChart3 size={18} color="#FFB300" />, text: 'Estadísticas avanzadas' },
    { icon: <Check size={18} color="#FFB300" />, text: 'Acceso a todos los quizzes' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem'
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, #18182a 0%, #1a1a2e 100%)',
          border: '1px solid rgba(121, 134, 203, 0.18)',
          borderRadius: '24px',
          overflow: 'hidden',
          width: '100%',
          maxWidth: '480px',
          position: 'relative'
        }}
      >
        {/* Botón X */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            zIndex: 10,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '99px',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.08)';
          }}
        >
          <X size={18} color="rgba(255,255,255,0.6)" />
        </button>

        {/* Header con gradiente */}
        <div
          style={{
            background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)',
            padding: '2.5rem 2rem',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.15) 0%, transparent 60%)'
            }}
          />

          {/* Icono de smartphone */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4, type: 'spring' }}
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '1rem',
              position: 'relative',
              zIndex: 1
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                background: 'rgba(255, 179, 0, 0.15)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid rgba(255, 179, 0, 0.3)'
              }}
            >
              <Smartphone size={40} color="#FFB300" />
            </div>
          </motion.div>

          <h1
            style={{
              fontFamily: "'Sora', system-ui",
              fontSize: '1.7rem',
              fontWeight: 800,
              color: 'white',
              margin: '0 0 0.5rem',
              position: 'relative',
              zIndex: 1
            }}
          >
            Acceso Premium
          </h1>
          <p
            style={{
              color: 'rgba(255,255,255,0.65)',
              fontSize: '0.95rem',
              margin: 0,
              position: 'relative',
              zIndex: 1,
              lineHeight: '1.5'
            }}
          >
            {featureName} es solo para usuarios premium. Descarga la app oficial y suscríbete.
          </p>
        </div>

        {/* Contenido */}
        <div style={{ padding: '2rem' }}>
          {/* Features */}
          <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.3 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '1rem',
                  background: 'rgba(255, 179, 0, 0.05)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 179, 0, 0.15)'
                }}
              >
                {feature.icon}
                <span
                  style={{
                    color: 'rgba(255,255,255,0.85)',
                    fontSize: '0.95rem',
                    fontWeight: 500
                  }}
                >
                  {feature.text}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Botón principal - Google Play */}
          <motion.a
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              width: '100%',
              background: '#FFB300',
              color: '#1a1200',
              border: 'none',
              borderRadius: '14px',
              padding: '1.2rem',
              fontFamily: "'Sora', system-ui",
              fontWeight: 800,
              fontSize: '1rem',
              cursor: 'pointer',
              textDecoration: 'none',
              marginBottom: '1rem',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#FFC020';
              e.target.style.boxShadow = '0 8px 24px rgba(255, 179, 0, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#FFB300';
              e.target.style.boxShadow = 'none';
            }}
          >
            <Smartphone size={20} />
            Descargar App — Google Play
          </motion.a>

          {/* Botón secundario - Cerrar */}
          <button
            onClick={onClose}
            style={{
              width: '100%',
              background: 'none',
              border: '1.5px solid rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.6)',
              borderRadius: '12px',
              padding: '1rem',
              fontFamily: "'Sora', system-ui",
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.05)';
              e.target.style.color = 'rgba(255,255,255,0.8)';
              e.target.style.borderColor = 'rgba(255,255,255,0.25)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'none';
              e.target.style.color = 'rgba(255,255,255,0.6)';
              e.target.style.borderColor = 'rgba(255,255,255,0.15)';
            }}
          >
            Continuar explorando
          </button>

          {/* Info footer */}
          <p
            style={{
              textAlign: 'center',
              color: 'rgba(255,255,255,0.35)',
              fontSize: '0.75rem',
              marginTop: '1.5rem',
              marginBottom: 0,
              lineHeight: '1.5'
            }}
          >
            Al descargar la app, puedes suscribirte directamente a través de Google Play. Tu suscripción se sincronizará automáticamente.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
