import React, { useState } from 'react';
import { Clock, BookOpen, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const CONVOCATORIAS = [
  {
    id: 'renfe',
    emoji: '🚂',
    nombre: 'OPE Operador Comercial',
    nombreCorto: 'Operador Comercial',
    empresa: 'Renfe Viajeros',
    descripcion: 'Grupo N2 · Atención al viajero, normativa de transporte y servicios AVE/LD.',
    preguntas: 443,
    estado: 'active',
    color: '#7C3AED',
    colorLight: 'rgba(124,58,237,0.25)',
    colorBorder: 'rgba(124,58,237,0.55)',
    colorBg: 'linear-gradient(145deg, rgba(124,58,237,0.38) 0%, rgba(124,58,237,0.16) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(124,58,237,0.58) 0%, rgba(124,58,237,0.3) 100%)',
    examen: '60 preguntas · 90 min · Penalización -0.33',
  },
  {
    id: 'logirail',
    emoji: '🚃',
    nombre: 'OPE Logística & Operaciones',
    nombreCorto: 'Operador Comercial',
    empresa: 'LogiRAIL',
    descripcion: 'Especialista Operaciones · Memoria empresa, Ley Igualdad y PRL.',
    preguntas: 35,
    estado: 'active',
    color: '#0284c7',
    colorLight: 'rgba(2,132,199,0.25)',
    colorBorder: 'rgba(2,132,199,0.55)',
    colorBg: 'linear-gradient(145deg, rgba(2,132,199,0.38) 0%, rgba(2,132,199,0.16) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(2,132,199,0.58) 0%, rgba(2,132,199,0.3) 100%)',
    examen: '20 preguntas · 90 min · Sin penalización',
  },
  {
    id: 'sanidad',
    emoji: '🏥',
    nombre: 'Oposiciones Sanidad',
    nombreCorto: 'Sanidad',
    empresa: 'SNS · CCAA',
    descripcion: 'Próximamente disponible en El Opositor.',
    preguntas: 0,
    estado: 'soon',
    color: '#059669',
    colorLight: 'rgba(5,150,105,0.2)',
    colorBorder: 'rgba(5,150,105,0.45)',
    colorBg: 'linear-gradient(145deg, rgba(5,150,105,0.32) 0%, rgba(5,150,105,0.13) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(5,150,105,0.48) 0%, rgba(5,150,105,0.22) 100%)',
    examen: '',
  },
  {
    id: 'justicia',
    emoji: '⚖️',
    nombre: 'Oposiciones Justicia',
    nombreCorto: 'Justicia',
    empresa: 'Min. Justicia',
    descripcion: 'Próximamente disponible en El Opositor.',
    preguntas: 0,
    estado: 'soon',
    color: '#d97706',
    colorLight: 'rgba(217,119,6,0.2)',
    colorBorder: 'rgba(217,119,6,0.45)',
    colorBg: 'linear-gradient(145deg, rgba(217,119,6,0.32) 0%, rgba(217,119,6,0.13) 100%)',
    colorBgHover: 'linear-gradient(145deg, rgba(217,119,6,0.48) 0%, rgba(217,119,6,0.22) 100%)',
    examen: '',
  },
  {
    id: 'policia',
    emoji: '👮',
    nombre: 'Policía Nacional',
    nombreCorto: 'Policía',
    empresa: 'Min. Interior',
    descripcion: 'Próximamente disponible en El Opositor.',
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
    id: 'educacion',
    emoji: '📚',
    nombre: 'Oposiciones Educación',
    nombreCorto: 'Educación',
    empresa: 'Min. Educación',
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
];

// Variantes de animación para el efecto cascada
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 } // Retraso entre tarjetas
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};


// ── Componente AdStrip ────────────────────────────────────────────────────────
// Cambia los datos de `ad` por los reales cuando tengas AdSense aprobado.
// Solo se muestra si isPremium === false (o si no se pasa la prop).
const ADS_DATA = [
  {
    icon: '📚',
    iconBg: '#1a3a5c',
    title: 'Academia Renfe Online — Clases en vivo',
    sub: 'Preparadores especializados · Primera sesión gratis',
    ctaText: 'Ver más',
    ctaBg: '#0078d4',
    url: '#',
  },
  {
    icon: '🎓',
    iconBg: '#2d1f3d',
    title: 'Temario PDF Renfe OPE 2026 — Actualizado',
    sub: '647 páginas · Descarga inmediata',
    ctaText: 'Descargar',
    ctaBg: '#7c3aed',
    url: '#',
  },
  {
    icon: '✅',
    iconBg: '#1a3a1f',
    title: 'Test de Oposiciones Pro — AGE y Justicia',
    sub: '+2.000 preguntas · Primer mes gratis',
    ctaText: 'Probar',
    ctaBg: '#16a34a',
    url: '#',
  },
];

function AdStrip({ slot = 0 }) {
  const ad = ADS_DATA[slot % ADS_DATA.length];
  return (
    <div style={{
      background: 'rgba(13,17,36,0.95)',
      borderTop: '1px solid rgba(121,134,203,0.1)',
      borderBottom: '1px solid rgba(121,134,203,0.1)',
      padding: '0.55rem 1.25rem',
      display: 'flex', alignItems: 'center', gap: '0.75rem',
    }}>
      {/* Etiqueta "Publicidad" */}
      <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.18)', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap', flexShrink: 0 }}>
        Publicidad
      </span>
      <div style={{ width: '1px', height: '26px', background: 'rgba(121,134,203,0.12)', flexShrink: 0 }} />
      <div style={{ width: '28px', height: '28px', background: ad.iconBg, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>
        {ad.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.75)', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {ad.title}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {ad.sub}
        </div>
      </div>
      <a href={ad.url} target="_blank" rel="noopener noreferrer" style={{
        background: ad.ctaBg, color: 'white', border: 'none', borderRadius: '6px',
        padding: '0.35rem 0.75rem', fontSize: '0.72rem', fontWeight: 700,
        cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0,
      }}>
        {ad.ctaText}
      </a>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

export default function ConvocatoriaSelector({ onSelect, user, onGoToProfile, onLogout, nombre }) {
  const [hovered, setHovered] = useState(null);

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #0f1429; overflow-x: hidden; }
    .cs-list-card { transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
    .cs-list-card:hover { transform: translateY(-3px); }
    .cs-list-card-soon { opacity: 0.5; cursor: default; }
    .cs-list-card-soon:hover { transform: none !important; }
    .cs-grid-card { transition: transform 0.15s; cursor: pointer; }
    .cs-grid-card-soon { opacity: 0.5; cursor: default; }

    /* Mobile: grid visible, list hidden */
    .cs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.65rem; }
    .cs-list  { display: none; }

    /* Desktop: list visible, grid hidden */
    @media (min-width: 640px) {
      .cs-grid { display: none; }
      .cs-list  { display: flex; flex-direction: column; gap: 0.85rem; }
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
        fontFamily: "'Nunito', system-ui, sans-serif", // <-- Terminado en "
        padding: '0 0 3rem',
      }}
    >
    
      <style>{STYLES}</style>

      {/* NAV */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.25rem',
        background: 'rgba(15,20,41,0.95)',
        borderBottom: '1px solid rgba(121,134,203,0.1)',
        position: 'sticky', top: 0, zIndex: 100,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <svg viewBox="0 0 48 48" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/>
            <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
            <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="11" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
          </svg>
          <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', color: 'white', letterSpacing: '-0.02em' }}>
            El Opositor<span style={{ color: '#FFB300' }}>.</span>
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
          background: 'rgba(255,179,0,0.1)',
          border: '1px solid rgba(255,179,0,0.2)',
          borderRadius: '99px',
          padding: '0.35rem 1rem',
          fontSize: '0.78rem', fontWeight: 700, color: '#FFB300',
          letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '1rem',
        }}>
          ¡Bienvenido, {firstName}!
        </div>
        <h1 style={{
          fontFamily: "'Sora', system-ui",
          fontSize: '1.75rem', fontWeight: 800, color: 'white',
          margin: '0 0 0.6rem', lineHeight: 1.2, letterSpacing: '-0.02em',
        }}>
          ¿Para qué oposición<br />
          <span style={{ color: '#FFB300' }}>quieres prepararte?</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', margin: 0, lineHeight: 1.6 }}>
          Selecciona tu convocatoria y accede a tu simulador personalizado.
        </p>
      </motion.div>

      {/* BANNER PUBLICIDAD — entre saludo y convocatorias */}
      <AdStrip slot={1} />

      {/* ── MÓVIL: GRID 3 columnas ANIMADO ── */}
      <motion.div 
        className="cs-grid" 
        style={{ maxWidth: '600px', margin: '0 auto', padding: '0 1rem' }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {CONVOCATORIAS.map((c, i) => {
          const isActive = c.estado === 'active';
          return (
            <motion.div
              key={c.id}
              variants={itemVariants}
              whileTap={isActive ? { scale: 0.94 } : {}}
              className={`cs-grid-card ${!isActive ? 'cs-grid-card-soon' : ''}`}
              onClick={() => isActive && onSelect(c.id)}
              style={{
                background: c.colorBg,
                border: `1.5px solid ${c.colorBorder}`,
                borderRadius: '18px',
                padding: '0.85rem',
                aspectRatio: '1',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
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
                  fontSize: '0.7rem', color: 'white', lineHeight: 1.25, marginBottom: '0.1rem',
                }}>{c.nombreCorto}</div>
                <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.55)', fontWeight: 600 }}>
                  {c.empresa}
                </div>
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
        className="cs-list" 
        style={{ maxWidth: '600px', margin: '0 auto', padding: '0.5rem 1.25rem' }}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {CONVOCATORIAS.map((c, i) => {
          const isActive = c.estado === 'active';
          return (
            <motion.div
              key={c.id}
              variants={itemVariants}
              whileTap={isActive ? { scale: 0.98 } : {}}
              className={`cs-list-card ${!isActive ? 'cs-list-card-soon' : ''}`}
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

      <div style={{ textAlign: 'center', padding: '1.5rem 1.25rem 0', color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>
        Tu progreso se guarda por separado en cada convocatoria.
      </div>

      {/* FOOTER */}
      <div style={{ borderTop: '1px solid rgba(121,134,203,0.1)', padding: '1.5rem 1.25rem 2rem', textAlign: 'center', marginTop: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <svg viewBox="0 0 48 48" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/>
            <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
            <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="9" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
          </svg>
          <span style={{ fontFamily: "'Sora', system-ui", fontWeight: 700, color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>El Opositor</span>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.18)', fontSize: '0.72rem', margin: 0, lineHeight: 1.6 }}>
          App no oficial · No afiliada a ningún organismo público · © 2026 El Opositor
        </p>
      </div>

    </motion.div>
  );
}