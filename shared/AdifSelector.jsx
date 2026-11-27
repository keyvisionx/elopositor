import React, { useState } from 'react';
import { Clock, BookOpen, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const PUESTOS_ADIF = [
  {
    id: 'comun',
    emoji: '📘',
    nombre: 'Temario Común',
    nombreCorto: 'Temario Común',
    empresa: 'Adif',
    descripcion: 'Igualdad, PRL, Estatuto ADIF, Incompatibilidades, Código de Conducta y Sector Ferroviario.',
    preguntas: 120,
    estado: 'active',
    color: '#0d9488',
    colorLight: 'rgba(13,148,136,0.25)',
    colorBorder: 'rgba(13,148,136,0.55)',
    colorBg: 'linear-gradient(145deg, rgba(13,148,136,0.38) 0%, rgba(13,148,136,0.16) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(13,148,136,0.58) 0%, rgba(13,148,136,0.3) 100%)',
    examen: '30 preguntas · 90 min · Sin penalización',
  },
  {
    id: 'rodalies',
    emoji: '🚆',
    nombre: 'Coordinador de la Red de Rodalies de Catalunya',
    nombreCorto: 'Rodalies',
    empresa: 'Adif',
    descripcion: 'Próximamente disponible en El Opositor.',
    preguntas: 0,
    estado: 'soon',
    color: '#2563eb',
    colorLight: 'rgba(37,99,235,0.2)',
    colorBorder: 'rgba(37,99,235,0.45)',
    colorBg: 'linear-gradient(145deg, rgba(37,99,235,0.32) 0%, rgba(37,99,235,0.13) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(37,99,235,0.48) 0%, rgba(37,99,235,0.22) 100%)',
    examen: '',
  },
  {
    id: 'urbanismo',
    emoji: '🏗️',
    nombre: 'Jefe de Urbanismo e Inventario',
    nombreCorto: 'Urbanismo',
    empresa: 'Adif',
    descripcion: 'Próximamente disponible en El Opositor.',
    preguntas: 0,
    estado: 'soon',
    color: '#b45309',
    colorLight: 'rgba(180,83,9,0.2)',
    colorBorder: 'rgba(180,83,9,0.45)',
    colorBg: 'linear-gradient(145deg, rgba(180,83,9,0.32) 0%, rgba(180,83,9,0.13) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(180,83,9,0.48) 0%, rgba(180,83,9,0.22) 100%)',
    examen: '',
  },
  {
    id: 'operativo',
    emoji: '👷',
    nombre: 'Ingreso Personal Operativo',
    nombreCorto: 'P. Operativo',
    empresa: 'Adif',
    descripcion: 'Convocatoria Pública de Ingreso en categorías de Personal Operativo. Próximamente disponible.',
    preguntas: 0,
    estado: 'soon',
    color: '#dc2626',
    colorLight: 'rgba(220,38,38,0.2)',
    colorBorder: 'rgba(220,38,38,0.45)',
    colorBg: 'linear-gradient(145deg, rgba(220,38,38,0.32) 0%, rgba(220,38,38,0.13) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(220,38,38,0.48) 0%, rgba(220,38,38,0.22) 100%)',
    examen: '',
  },
  {
    id: 'mando',
    emoji: '🧭',
    nombre: 'Ingreso Mando Intermedio y Cuadro',
    nombreCorto: 'Mando y Cuadro',
    empresa: 'Adif',
    descripcion: 'Presupuestaria, Transparencia, Evaluación Ambiental, Canal Ético, Reglamento Ferroviario, Estatuto de los Trabajadores y Ley General de la Seguridad Social.',
    preguntas: 140,
    estado: 'active',
    color: '#7C3AED',
    colorLight: 'rgba(124,58,237,0.25)',
    colorBorder: 'rgba(124,58,237,0.55)',
    colorBg: 'linear-gradient(145deg, rgba(124,58,237,0.38) 0%, rgba(124,58,237,0.16) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(124,58,237,0.58) 0%, rgba(124,58,237,0.3) 100%)',
    examen: '30 preguntas · 90 min · Sin penalización',
  },
];

// Variantes de animación para el efecto cascada
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};

export default function AdifSelector({ onSelect, onBack, user, onGoToProfile, onLogout, nombre, isPremium, puestos = PUESTOS_ADIF, marca = 'Adif', emojiMarca = '🚉' }) {
  const [hovered, setHovered] = useState(null);

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #0f1429; overflow-x: hidden; }
    .as-list-card { transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
    .as-list-card:hover { transform: translateY(-3px); }
    .as-list-card-soon { opacity: 0.5; cursor: default; }
    .as-list-card-soon:hover { transform: none !important; }
    .as-grid-card { transition: transform 0.15s; cursor: pointer; }
    .as-grid-card-soon { opacity: 0.5; cursor: default; }

    /* Mobile: grid visible, list hidden */
    .as-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.65rem; }
    .as-list  { display: none; }

    /* Desktop: list visible, grid hidden */
    @media (min-width: 640px) {
      .as-grid { display: none; }
      .as-list  { display: flex; flex-direction: column; gap: 0.85rem; }
    }
  `;

  const firstName = nombre || user?.email?.split('@')[0] || 'Opositor';

  return (
   <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        minHeight: '100vh',
        background: '#0f1429',
        fontFamily: "'Nunito', system-ui, sans-serif",
        paddingTop: 'var(--ad-banner-offset, 0px)',
        paddingBottom: '6rem'
      }}
    >

      <style>{STYLES}</style>

      {/* NAV */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.25rem',
        background: 'rgba(15,20,41,0.95)',
        borderBottom: '1px solid rgba(121,134,203,0.1)',
        position: 'sticky',
        top: 'var(--ad-banner-offset, 0px)',
        zIndex: 100,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} title="Volver a oposiciones"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }}>
            <ChevronLeft size={18} />
          </motion.button>
          <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', color: 'white', letterSpacing: '-0.02em' }}>
            {marca}<span style={{ color: '#FFB300' }}>.</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <motion.button whileTap={{ scale: 0.95 }} onClick={onGoToProfile} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '10px',
            padding: '0.45rem 0.8rem', color: 'rgba(255,255,255,0.7)',
            cursor: 'pointer', fontSize: '0.8rem',
            fontFamily: "'Nunito', system-ui", fontWeight: 700,
          }}>
            👤 Mi Perfil
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={onLogout} style={{
            display: 'flex', alignItems: 'center', gap: '0.35rem',
            background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '10px',
            padding: '0.45rem 0.8rem', color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer', fontSize: '0.8rem',
            fontFamily: "'Nunito', system-ui", fontWeight: 700,
          }}>
            Salir
          </motion.button>
        </div>
      </nav>

      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        style={{ padding: '2.5rem 1.25rem 1.5rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}
      >
        <div style={{
          display: 'inline-block',
          background: 'rgba(13,148,136,0.12)',
          border: '1px solid rgba(13,148,136,0.3)',
          borderRadius: '99px',
          padding: '0.35rem 1rem',
          fontSize: '0.78rem', fontWeight: 700, color: '#2dd4bf',
          letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '1rem',
        }}>
          {emojiMarca} {marca} · {firstName}
        </div>
        <h1 style={{
          fontFamily: "'Sora', system-ui",
          fontSize: '1.75rem', fontWeight: 800, color: 'white',
          margin: '0 0 0.6rem', lineHeight: 1.2, letterSpacing: '-0.02em',
        }}>
          ¿A qué convocatoria<br />
          <span style={{ color: '#FFB300' }}>te presentas?</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', margin: 0, lineHeight: 1.6 }}>
          Empieza por el temario común y, cuando esté disponible, añade el temario específico de tu puesto.
        </p>
      </motion.div>

      {/* ── MÓVIL: GRID 2 columnas ANIMADO ── */}
      <motion.div
        className="as-grid"
        style={{ maxWidth: '600px', margin: '0 auto', padding: '0 1rem' }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {puestos.map((c) => {
          const isActive = c.estado === 'active';
          return (
            <motion.div
              key={c.id}
              variants={itemVariants}
              whileTap={isActive ? { scale: 0.96 } : {}}
              className={`as-grid-card ${!isActive ? 'as-grid-card-soon' : ''}`}
              onClick={() => isActive && onSelect(c.id)}
              style={{
                background: c.colorBg,
                border: `1.5px solid ${c.colorBorder}`,
                borderRadius: '18px',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
                minHeight: '132px',
              }}
            >
              {!isActive && (
                <div style={{
                  position: 'absolute', top: '0.45rem', right: '0.45rem',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'rgba(255,255,255,0.6)',
                  fontSize: '0.48rem', fontWeight: 700,
                  padding: '0.1rem 0.32rem', borderRadius: '99px',
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>Pronto</div>
              )}

              <div style={{ fontSize: '1.75rem', lineHeight: 1 }}>{c.emoji}</div>

              <div>
                <div style={{
                  fontFamily: "'Sora', system-ui", fontWeight: 800,
                  fontSize: '0.75rem', color: 'white', lineHeight: 1.25, marginBottom: '0.1rem',
                }}>{c.nombreCorto}</div>
                {isActive && (
                  <div style={{
                    marginTop: '0.3rem',
                    display: 'inline-flex', alignItems: 'center', gap: '0.2rem',
                    background: 'rgba(0,0,0,0.25)',
                    borderRadius: '99px', padding: '0.12rem 0.4rem',
                    fontSize: '0.55rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)',
                  }}>
                    <BookOpen size={8} /> {c.preguntas}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── ESCRITORIO: LISTA ANIMADA ── */}
      <motion.div
        className="as-list"
        style={{ maxWidth: '600px', margin: '0 auto', padding: '0.5rem 1.25rem' }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {puestos.map((c) => {
          const isActive = c.estado === 'active';
          return (
            <motion.div
              key={c.id}
              variants={itemVariants}
              whileTap={isActive ? { scale: 0.98 } : {}}
              className={`as-list-card ${!isActive ? 'as-list-card-soon' : ''}`}
              onClick={() => isActive && onSelect(c.id)}
              onMouseEnter={() => isActive && setHovered(c.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: hovered === c.id ? c.colorBgHover : c.colorBg,
                border: `1px solid ${c.colorBorder}`,
                borderRadius: '18px',
                padding: '1.25rem 1.5rem',
                display: 'flex', alignItems: 'center', gap: '1rem',
                boxShadow: hovered === c.id ? `0 8px 32px ${c.colorLight}` : `0 2px 12px ${c.colorLight}`,
              }}
            >
              <div style={{
                width: '52px', height: '52px',
                background: 'rgba(0,0,0,0.2)',
                border: `1px solid ${c.colorBorder}`,
                borderRadius: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.6rem', flexShrink: 0,
              }}>
                {c.emoji}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 700, fontSize: '0.95rem', color: 'white' }}>
                    {c.nombre}
                  </span>
                  {!isActive && (
                    <span style={{
                      background: 'rgba(0,0,0,0.2)', color: 'rgba(255,255,255,0.5)',
                      fontSize: '0.62rem', fontWeight: 700,
                      padding: '0.15rem 0.5rem', borderRadius: '99px',
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                    }}>Próximamente</span>
                  )}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginBottom: '0.4rem', fontWeight: 700 }}>
                  {c.empresa}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.82rem', lineHeight: 1.4 }}>
                  {c.descripcion}
                </div>
                {isActive && (
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: '0.3rem',
                      background: 'rgba(0,0,0,0.2)', color: 'white',
                      fontSize: '0.72rem', fontWeight: 700,
                      padding: '0.2rem 0.6rem', borderRadius: '99px',
                      border: `1px solid ${c.colorBorder}`,
                    }}>
                      <BookOpen size={11} /> {c.preguntas} preguntas
                    </span>
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: '0.3rem',
                      background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)',
                      fontSize: '0.72rem', fontWeight: 700,
                      padding: '0.2rem 0.6rem', borderRadius: '99px',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}>
                      <Clock size={11} /> {c.examen}
                    </span>
                  </div>
                )}
              </div>

              {isActive && (
                <div style={{
                  width: '36px', height: '36px',
                  background: hovered === c.id ? c.color : 'rgba(255,255,255,0.08)',
                  borderRadius: '99px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'background 0.2s',
                }}>
                  <ChevronRight size={18} color={hovered === c.id ? 'white' : 'rgba(255,255,255,0.4)'} />
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>

      <div style={{ borderTop: '1px solid rgba(121,134,203,0.1)', padding: '1.5rem 1.25rem 2rem', textAlign: 'center', marginTop: '1rem' }}>
        <button onClick={onBack} style={{
          background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)',
          fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
          fontFamily: "'Nunito', system-ui", display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
        }}>
          <ChevronLeft size={14} /> Volver a todas las oposiciones
        </button>
      </div>

    </motion.div>
  );
}
