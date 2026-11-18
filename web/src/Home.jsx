import React, { useState, useEffect } from 'react';
import { ArrowRight, BookOpen, Target, Star, Award, BarChart3, Shield, Zap, CheckCircle2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Privacidad from './Privacidad';
import Terminos from './Terminos';
import AvisoLegal from './AvisoLegal';
import Soporte from './Soporte';

// --- VARIANTES DE ANIMACIÓN ---
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const floatAnimation = {
  y: [-8, 8, -8],
  transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
};


// ── Componente AdStrip ────────────────────────────────────────────────────────
// NOTA: Los ads no están implementados. URL vacío (#) previene navegación accidental.
// TODO: Implementar partners reales o remover completamente cuando haya AdSense aprobado.
const ADS_DATA = [
  {
    icon: '📚',
    iconBg: '#1a3a5c',
    title: 'Academia Renfe Online — Clases en vivo',
    sub: 'Preparadores especializados · Primera sesión gratis',
    ctaText: 'Ver más',
    ctaBg: '#0078d4',
    url: null,
    disabled: true,
  },
  {
    icon: '🎓',
    iconBg: '#2d1f3d',
    title: 'Temario PDF Renfe OPE 2026 — Actualizado',
    sub: '647 páginas · Descarga inmediata',
    ctaText: 'Descargar',
    ctaBg: '#7c3aed',
    url: null,
    disabled: true,
  },
  {
    icon: '✅',
    iconBg: '#1a3a1f',
    title: 'Test de Oposiciones Pro — AGE y Justicia',
    sub: '+2.000 preguntas · Primer mes gratis',
    ctaText: 'Probar',
    ctaBg: '#16a34a',
    url: null,
    disabled: true,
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
      {ad.disabled ? (
        <button disabled style={{
          background: ad.ctaBg, color: 'white', border: 'none', borderRadius: '6px',
          padding: '0.35rem 0.75rem', fontSize: '0.72rem', fontWeight: 700,
          cursor: 'not-allowed', opacity: 0.5, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {ad.ctaText}
        </button>
      ) : (
        <a href={ad.url} target="_blank" rel="noopener noreferrer" style={{
          background: ad.ctaBg, color: 'white', border: 'none', borderRadius: '6px',
          padding: '0.35rem 0.75rem', fontSize: '0.72rem', fontWeight: 700,
          cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {ad.ctaText}
        </a>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

// ── Planes y precios ──────────────────────────────────────────────────────────
// Ponlo en true cuando los pagos (RevenueCat / Play Store) estén configurados.
const SHOW_PLANS = false;

const PLANS = [
  {
    id: 'basico',
    name: 'PLAN BÁSICO',
    price: '2,99€',
    unit: 'al mes',
    intro: 'Incluye:',
    items: ['Tests de práctica por bloques', 'Repaso de preguntas falladas', 'Flashcards y favoritas'],
    card: { background: 'rgba(57,73,171,0.3)', border: '1.5px solid rgba(121,134,203,0.3)' },
    head: { background: 'linear-gradient(135deg, rgba(80,100,200,0.5) 0%, rgba(57,73,171,0.3) 100%)', borderBottom: '1px solid rgba(121,134,203,0.2)' },
    nameColor: '#7986CB', priceColor: 'white', unitColor: 'rgba(255,255,255,0.4)',
    check: '#4ade80', itemColor: 'rgba(255,255,255,0.7)',
    btnClass: 'home-btn-outline', btnStyle: {},
  },
  {
    id: 'estandar',
    name: 'PLAN ESTÁNDAR',
    price: '7,99€',
    unit: 'al mes',
    badge: 'MÁS POPULAR',
    intro: 'Todo lo del plan básico, más:',
    items: ['Simulacro Examen Oficial cronometrado', 'Estadísticas avanzadas de rendimiento', 'Actualizaciones del banco de preguntas'],
    card: {
      background: 'linear-gradient(135deg, rgba(255,179,0,0.15) 0%, rgba(255,179,0,0.08) 100%)',
      border: '2px solid rgba(255,179,0,0.4)', position: 'relative', scale: 1.05,
    },
    head: { background: 'linear-gradient(135deg, #FFB300 0%, rgba(255,179,0,0.8) 100%)', borderBottom: '1px solid rgba(255,179,0,0.2)' },
    nameColor: '#1a1200', priceColor: '#1a1200', unitColor: 'rgba(26,18,0,0.6)',
    check: '#FFB300', itemColor: 'rgba(255,255,255,0.8)',
    btnClass: 'home-btn-gold', btnStyle: {},
  },
  {
    id: 'anual',
    name: 'PLAN ANUAL',
    price: '24,99€',
    unit: 'al año',
    save: 'Ahorra 20%',
    intro: 'Acceso completo:',
    items: ['Tests de práctica ilimitados', 'Simulacro Examen Oficial cronometrado', 'Estadísticas avanzadas', 'Todas las funciones premium', 'Actualizaciones continuas'],
    card: { background: 'rgba(74,222,128,0.1)', border: '1.5px solid rgba(74,222,128,0.3)' },
    head: { background: 'linear-gradient(135deg, rgba(74,222,128,0.3) 0%, rgba(34,197,94,0.2) 100%)', borderBottom: '1px solid rgba(74,222,128,0.2)' },
    nameColor: '#4ade80', priceColor: 'white', unitColor: 'rgba(255,255,255,0.4)',
    check: '#4ade80', itemColor: 'rgba(255,255,255,0.7)',
    btnClass: 'home-btn-outline', btnStyle: { borderColor: 'rgba(74,222,128,0.4)', color: '#4ade80' },
  },
];
// ─────────────────────────────────────────────────────────────────────────────

export default function Home({ onGoToLogin, onGoToRegister }) {
  const [legalView, setLegalView] = useState(null);

  // Cuando abrimos una página legal, añadimos una entrada al historial del navegador
  // `url` es la dirección pública de la página (/privacidad, /terminos...), para que
  // se vea y se pueda compartir en la web.
  const openLegal = (view, url) => {
    window.history.pushState({ legalView: view }, '', url);
    setLegalView(view);
  };

  // Cuando el usuario pulsa el botón ATRÁS del navegador/móvil
  useEffect(() => {
    const handlePopState = () => {
      setLegalView(null); // volver a Home sin salir de la app
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Renderizar páginas legales
  if (legalView === 'privacidad') return <Privacidad onBack={() => { window.history.back(); }} />;
  if (legalView === 'terminos')   return <Terminos   onBack={() => { window.history.back(); }} />;
  if (legalView === 'aviso')      return <AvisoLegal onBack={() => { window.history.back(); }} />;
  if (legalView === 'soporte')    return <Soporte    onBack={() => { window.history.back(); }} />;

  const features = [
    { icon: <BookOpen size={22} />, title: 'Más de 440 preguntas', desc: 'Banco completo estructurado por bloques temáticos oficiales.' },
    { icon: <Award size={22} />, title: 'Simulacro oficial', desc: '60 preguntas · 90 min · penalización real como en el examen.' },
    { icon: <Target size={22} />, title: 'Repaso de fallos', desc: 'El sistema detecta tus errores y te los vuelve a preguntar.' },
    { icon: <Star size={22} />, title: 'Preguntas favoritas', desc: 'Marca las dudosas para repasar cuando quieras.' },
    { icon: <BarChart3 size={22} />, title: 'Estadísticas por bloque', desc: 'Descubre exactamente dónde necesitas mejorar.' },
    { icon: <Shield size={22} />, title: 'Progreso en la nube', desc: 'Tu historial guardado y sincronizado en cualquier dispositivo.' },
  ];

  const oposTypes = [
    { emoji: '🚂', name: 'Operador Comercial Renfe', active: true },
    { emoji: '🏥', name: 'Sanidad', active: false },
    { emoji: '⚖️', name: 'Justicia', active: false },
    { emoji: '🏛️', name: 'Administración General', active: false },
    { emoji: '👮', name: 'Policía y Seguridad', active: false },
    { emoji: '📚', name: 'Educación', active: false },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0f1429',
      fontFamily: "'Nunito', system-ui, sans-serif",
      overflowX: 'hidden',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
        html, body { overflow-x: hidden; margin: 0; padding: 0; background: #0f1429; }
        * { box-sizing: border-box; min-width: 0; }
        .home-btn-gold { background:#FFB300; color:#1a1200; font-family:'Sora',system-ui; font-weight:800; border:none; border-radius:14px; cursor:pointer; transition:background 0.2s, transform 0.15s; }
        .home-btn-gold:hover { background:#FFC933; transform:translateY(-2px); }
        .home-btn-outline { background:transparent; color:#7986CB; font-family:'Sora',system-ui; font-weight:700; border:1.5px solid rgba(121,134,203,0.4); border-radius:14px; cursor:pointer; transition:all 0.2s; }
        .home-btn-outline:hover { background:rgba(121,134,203,0.1); border-color:#7986CB; color:white; }
        .home-feature-card { background:rgba(40,53,147,0.2); border:1px solid rgba(121,134,203,0.15); border-radius:16px; padding:1.25rem; transition:all 0.2s; }
        .home-feature-card:hover { background:rgba(40,53,147,0.35); border-color:rgba(121,134,203,0.35); transform:translateY(-2px); }
        .home-opos-pill { display:inline-flex; align-items:center; gap:0.5rem; padding:0.5rem 0.9rem; border-radius:99px; font-size:0.82rem; font-weight:700; border:1.5px solid; transition:all 0.2s; white-space:nowrap; cursor: default; }
        .home-opos-active { background:rgba(255,179,0,0.12); color:#FFB300; border-color:rgba(255,179,0,0.4); }
        .home-opos-coming { background:rgba(121,134,203,0.08); color:rgba(255,255,255,0.3); border-color:rgba(121,134,203,0.15); }
        .home-stat { text-align:center; }
        .home-stat-num { font-family:'Sora',system-ui; font-size:2.2rem; font-weight:800; color:#FFB300; line-height:1; }
        .home-stat-label { color:rgba(255,255,255,0.45); font-size:0.78rem; margin-top:0.3rem; }
        .home-divider { height:1px; background:rgba(121,134,203,0.1); margin:0 1rem; }
        .home-nav { display:flex; justify-content:space-between; align-items:center; padding:1rem 1.25rem; position:sticky; top:0; z-index:100; background:rgba(15,20,41,0.92); backdrop-filter:blur(12px); border-bottom:1px solid rgba(121,134,203,0.1); }
        .home-badge-soon { background:rgba(121,134,203,0.15); color:#7986CB; font-size:0.62rem; font-weight:700; padding:0.15rem 0.45rem; border-radius:99px; letter-spacing:0.06em; text-transform:uppercase; margin-left:0.3rem; }
        /* Móvil: ocultar mascota */
        .home-hero-mascot { display: none; }
        /* Móvil: centrar hero text y botones */
        .home-hero-text { text-align: center; }
        .home-hero-text p { margin-left: auto; margin-right: auto; }
        .home-hero-btns { justify-content: center; }
        /* Móvil: ocultar teléfono, centrar QR */
        .home-app-phone { display: none; }
        .home-app-right { width: 100% !important; justify-content: center !important; flex-direction: column !important; align-items: center !important; }
        @media (min-width: 640px) {
          .home-hero-mascot { display: flex; }
          .home-hero-text { text-align: left; }
          .home-hero-text p { margin-left: 0; margin-right: 0; }
          .home-hero-btns { justify-content: flex-start; }
          .home-app-phone { display: block; }
          .home-app-right { width: auto !important; justify-content: flex-start !important; flex-direction: row !important; align-items: flex-end !important; }
        }
      `}</style>

      {/* NAV */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="home-nav"
      >
        <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
          <svg viewBox="0 0 48 48" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/>
            <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
            <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="11" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
          </svg>
          <span style={{ fontFamily:"'Sora',system-ui", fontWeight:800, fontSize:'1.05rem', color:'white', letterSpacing:'-0.02em' }}>
            El Opositor<span style={{ color:'#FFB300' }}>.</span>
          </span>
        </div>
        <motion.button 
          whileTap={{ scale: 0.95 }}
          className="home-btn-gold" 
          onClick={onGoToLogin}
          style={{ padding:'0.55rem 1.1rem', fontSize:'0.88rem', display:'flex', alignItems:'center', gap:'0.4rem', borderRadius:'10px' }}
        >
          Acceder <ArrowRight size={15} />
        </motion.button>
      </motion.nav>

      {/* HERO */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        style={{ maxWidth:'900px', margin:'0 auto', padding:'2rem 1.25rem 0' }}
      >
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>

          {/* LEFT: texto */}
          <motion.div variants={fadeInUp} style={{ flex:'1 1 280px', minWidth:'260px' }} className="home-hero-text">
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'0.5rem',
              background:'rgba(255,179,0,0.1)', border:'1px solid rgba(255,179,0,0.2)',
              borderRadius:'99px', padding:'0.3rem 0.9rem',
              fontSize:'0.75rem', fontWeight:700, color:'#FFB300',
              letterSpacing:'0.06em', textTransform:'uppercase', marginBottom:'1.25rem',
            }}>
              ⚡ Simulador de oposiciones
            </div>

            <h1 style={{ fontFamily:"'Sora',system-ui", fontSize:'clamp(1.8rem,4vw,2.6rem)', fontWeight:800, color:'white', margin:'0 0 1rem', lineHeight:1.12, letterSpacing:'-0.03em' }}>
              Tu superpoder es<br />
              <span style={{ color:'#FFB300' }}>el conocimiento</span>
            </h1>

            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'1rem', lineHeight:1.65, margin:'0 0 1.75rem', maxWidth:'380px' }}>
              El simulador de oposiciones más completo de España. Tests reales, estadísticas avanzadas y todo lo que necesitas para{' '}
              <strong style={{ color:'rgba(255,255,255,0.85)' }}>conseguir tu plaza.</strong>
            </p>

            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginBottom:'1.25rem' }} className="home-hero-btns">
              <motion.button 
                whileTap={{ scale: 0.95 }}
                className="home-btn-gold" 
                onClick={onGoToRegister}
                style={{ padding:'0.9rem 1.75rem', fontSize:'0.95rem', display:'flex', alignItems:'center', gap:'0.5rem', borderRadius:'14px' }}
              >
                Empezar ahora <ArrowRight size={17} />
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                className="home-btn-outline" 
                onClick={onGoToLogin}
                style={{ padding:'0.9rem 1.25rem', fontSize:'0.95rem', display:'flex', alignItems:'center', gap:'0.5rem', borderRadius:'14px' }}
              >
                Iniciar sesión
              </motion.button>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <CheckCircle2 size={14} color="#4ade80" />
              <span style={{ color:'rgba(255,255,255,0.38)', fontSize:'0.8rem' }}>Acceso completo por solo</span>
              <span style={{ color:'#FFB300', fontFamily:"'Sora',system-ui", fontWeight:800, fontSize:'0.9rem' }}>14,99€</span>
              <span style={{ color:'rgba(255,255,255,0.25)', fontSize:'0.78rem' }}>· pago único</span>
            </div>
          </motion.div>

          {/* RIGHT: mascota con flotación continua */}
          <motion.div 
            variants={fadeInUp}
            style={{
              flex:'0 0 auto',
              display:'flex',
              alignItems:'flex-end',
              justifyContent:'center',
              width:'clamp(200px, 38vw, 320px)',
              margin:'0 auto',
            }} 
            className="home-hero-mascot"
          >
            <motion.img
              animate={floatAnimation}
              src="/opositor-hero.webp"
              alt="El Opositor — superhéroe de las oposiciones"
              style={{
                width:'100%',
                maxWidth:'320px',
                filter:'drop-shadow(0 8px 32px rgba(255,179,0,0.25))',
                userSelect:'none',
                pointerEvents:'none',
              }}
            />
          </motion.div>

        </div>
      </motion.div>

      {/* STATS (Aparece al hacer scroll) */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={fadeInUp}
        style={{ background:'rgba(40,53,147,0.2)', borderTop:'1px solid rgba(121,134,203,0.1)', borderBottom:'1px solid rgba(121,134,203,0.1)', padding:'1.5rem 1.25rem', margin:'1rem 0' }}
      >
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'0.5rem', maxWidth:'500px', margin:'0 auto' }}>
          {[
            { num: '+440', label: 'Preguntas oficiales' },
            { num: '+500', label: 'Opositores activos' },
            { num: '4.9★', label: 'Valoración media' },
          ].map((s, i) => (
            <div key={i} className="home-stat">
              <div className="home-stat-num">{s.num}</div>
              <div className="home-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* BANNER PUBLICIDAD — entre stats y tipos de oposición */}
      {/* PUBLICIDAD DESACTIVADA: <AdStrip slot={0} /> */}

      {/* TIPOS DE OPOSICIÓN */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={staggerContainer}
        style={{ padding:'2rem 1.25rem 1rem', maxWidth:'600px', margin:'0 auto' }}
      >
        <p style={{ color:'rgba(255,255,255,0.35)', fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', textAlign:'center', marginBottom:'1rem' }}>
          Oposiciones disponibles y próximamente
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', justifyContent:'center' }}>
          {oposTypes.map((o, i) => (
            <motion.span 
              variants={fadeInUp}
              whileHover={{ scale: 1.05 }}
              key={i} 
              className={`home-opos-pill ${o.active ? 'home-opos-active' : 'home-opos-coming'}`}
            >
              {o.emoji} {o.name}
              {!o.active && <span className="home-badge-soon">Pronto</span>}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* FEATURES */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={staggerContainer}
        style={{ padding:'1.5rem 1.25rem 2rem', maxWidth:'600px', margin:'0 auto' }}
      >
        <motion.h2 variants={fadeInUp} style={{ fontFamily:"'Sora',system-ui", fontSize:'1.35rem', fontWeight:800, color:'white', textAlign:'center', marginBottom:'1.25rem', letterSpacing:'-0.02em' }}>
          Todo lo que necesitas para aprobar
        </motion.h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:'0.75rem' }}>
          {features.map((f, i) => (
            <motion.div variants={fadeInUp} key={i} className="home-feature-card">
              <div style={{ color:'#FFB300', marginBottom:'0.6rem' }}>{f.icon}</div>
              <div style={{ fontFamily:"'Sora',system-ui", fontWeight:700, color:'white', fontSize:'0.88rem', marginBottom:'0.3rem' }}>{f.title}</div>
              <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.78rem', lineHeight:1.5 }}>{f.desc}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* PLANES Y PRECIOS (oculto hasta tener los pagos configurados: SHOW_PLANS) */}
      {SHOW_PLANS && (
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={staggerContainer}
        style={{ padding:'3rem 1.25rem', maxWidth:'1000px', margin:'0 auto' }}
      >
        <motion.h2 variants={fadeInUp} style={{ fontFamily:"'Sora',system-ui", fontSize:'2rem', fontWeight:800, color:'white', textAlign:'center', marginBottom:'1rem', letterSpacing:'-0.02em' }}>
          Planes y precios
        </motion.h2>
        <motion.p variants={fadeInUp} style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.95rem', textAlign:'center', maxWidth:'500px', margin:'0 auto 2.5rem' }}>
          Elige el plan que mejor se adapte a tu preparación. Todos incluyen acceso inmediato.
        </motion.p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:'1.5rem', maxWidth:'1000px', margin:'0 auto' }}>
          {PLANS.map((plan) => (
            <motion.div
              key={plan.id}
              variants={fadeInUp}
              style={{ ...plan.card, borderRadius:'16px', overflow:'hidden', display:'flex', flexDirection:'column' }}
            >
              {plan.badge && (
                <div style={{ position:'absolute', top:0, right:0, background:'#FFB300', color:'#1a1200', padding:'0.4rem 0.8rem', fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.05em' }}>
                  {plan.badge}
                </div>
              )}
              <div style={{ ...plan.head, padding:'1.5rem' }}>
                <div style={{ fontFamily:"'Sora',system-ui", fontSize:'1.1rem', fontWeight:700, color:plan.nameColor, marginBottom:'0.5rem' }}>{plan.name}</div>
                <div style={{ fontFamily:"'Sora',system-ui", fontSize:'2.5rem', fontWeight:800, color:plan.priceColor, lineHeight:1 }}>{plan.price}</div>
                <div style={{ color:plan.unitColor, fontSize:'0.85rem', marginTop:'0.3rem' }}>{plan.unit}</div>
                {plan.save && (
                  <div style={{ background:'rgba(74,222,128,0.2)', color:'#4ade80', padding:'0.4rem 0.8rem', borderRadius:'6px', fontSize:'0.75rem', fontWeight:700, marginTop:'0.8rem', textAlign:'center' }}>
                    {plan.save}
                  </div>
                )}
              </div>
              <div style={{ padding:'1.5rem', flex:1, display:'flex', flexDirection:'column' }}>
                <div style={{ marginBottom:'1.5rem' }}>
                  <div style={{ fontWeight:600, color:'white', fontSize:'0.9rem', marginBottom:'0.75rem' }}>{plan.intro}</div>
                  {plan.items.map((item) => (
                    <div key={item} style={{ display:'flex', alignItems:'flex-start', gap:'0.6rem', marginBottom:'0.6rem' }}>
                      <CheckCircle2 size={16} color={plan.check} style={{ marginTop:'0.2rem', flexShrink:0 }} />
                      <span style={{ color:plan.itemColor, fontSize:'0.85rem' }}>{item}</span>
                    </div>
                  ))}
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className={plan.btnClass}
                  onClick={onGoToRegister}
                  style={{ width:'100%', padding:'0.8rem 1rem', fontSize:'0.9rem', marginTop:'auto', borderRadius:'10px', ...plan.btnStyle }}
                >
                  Comenzar
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
        <p style={{ color:'rgba(255,255,255,0.3)', fontSize:'0.8rem', textAlign:'center', marginTop:'2rem' }}>
          Todos los planes incluyen cancelación flexible. Sin contratos de larga duración.
        </p>
      </motion.div>
      )}

      {/* CTA FINAL */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={fadeInUp}
        style={{ padding:'2rem 1.25rem 3rem', textAlign:'center', maxWidth:'480px', margin:'0 auto' }}
      >
        <div style={{ background:'rgba(40,53,147,0.3)', border:'1px solid rgba(121,134,203,0.2)', borderRadius:'20px', padding:'2rem 1.5rem' }}>
          <div style={{ fontFamily:"'Sora',system-ui", fontSize:'1.5rem', fontWeight:800, color:'white', marginBottom:'0.5rem', lineHeight:1.2 }}>
            ¿Listo para conseguir<br /><span style={{ color:'#FFB300' }}>tu plaza?</span>
          </div>
          <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.88rem', marginBottom:'1.5rem', lineHeight:1.6 }}>
            Únete a más de 500 opositores que ya se preparan con El Opositor.
          </p>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            className="home-btn-gold" 
            onClick={onGoToRegister}
            style={{ width:'100%', padding:'1rem', fontSize:'1rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', borderRadius:'14px' }}
          >
            Acceder al Simulador <Zap size={18} />
          </motion.button>
          <p style={{ color:'rgba(255,255,255,0.25)', fontSize:'0.75rem', marginTop:'0.9rem' }}>
            Pago único de 14,99€ · Sin suscripciones · Acceso de por vida
          </p>
        </div>
      </motion.div>

      {/* APP SECTION */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={fadeInUp}
        style={{ padding:'2rem 1.25rem 2.5rem', maxWidth:'860px', margin:'0 auto' }}
      >
        <div style={{
          background:'linear-gradient(135deg, rgba(40,53,147,0.5) 0%, rgba(15,20,41,0.8) 100%)',
          border:'1px solid rgba(121,134,203,0.2)',
          borderRadius:'24px',
          padding:'2rem 1.5rem',
          display:'flex',
          alignItems:'center',
          gap:'2rem',
          flexWrap:'wrap',
          position:'relative',
          overflow:'hidden',
        }}>

          {/* Glow decoration */}
          <div style={{ position:'absolute', top:'-40px', right:'-40px', width:'200px', height:'200px', background:'radial-gradient(circle, rgba(255,179,0,0.08) 0%, transparent 70%)', pointerEvents:'none' }} />

          {/* LEFT: texto + badges */}
          <div style={{ flex:'1 1 240px', minWidth:0 }}>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'0.45rem',
              background:'rgba(74,222,128,0.1)', border:'1px solid rgba(74,222,128,0.25)',
              borderRadius:'99px', padding:'0.25rem 0.75rem',
              fontSize:'0.72rem', fontWeight:700, color:'#4ade80',
              letterSpacing:'0.06em', textTransform:'uppercase', marginBottom:'0.85rem',
            }}>
              <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#4ade80', display:'inline-block' }} />
              App oficial disponible
            </div>

            <h2 style={{ fontFamily:"'Sora',system-ui", fontSize:'1.5rem', fontWeight:800, color:'white', margin:'0 0 0.5rem', lineHeight:1.2, letterSpacing:'-0.02em' }}>
              Lleva tu preparación<br />
              <span style={{ color:'#FFB300' }}>a donde vayas</span>
            </h2>
            <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.88rem', lineHeight:1.6, margin:'0 0 1.5rem', maxWidth:'320px' }}>
              Estudia en el autobús, en el metro o en el sofá. Tu progreso siempre sincronizado.
            </p>

            {/* Badges */}
            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'nowrap', alignItems:'center' }}>

              {/* Google Play — disponible */}
              <motion.a whileTap={{ scale: 0.95 }} href="#" style={{ textDecoration:'none' }}>
                <div style={{
                  display:'flex', alignItems:'center', gap:'0.6rem',
                  background:'#000', border:'1.5px solid rgba(255,255,255,0.15)',
                  borderRadius:'12px', padding:'0.5rem 1rem',
                  transition:'all 0.2s', cursor:'pointer',
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M3 20.5L13.5 12 3 3.5V20.5Z" fill="#4ade80"/>
                    <path d="M3 3.5L16 10.5L13.5 12L3 3.5Z" fill="#60a5fa"/>
                    <path d="M3 20.5L16 13.5L13.5 12L3 20.5Z" fill="#f87171"/>
                    <path d="M16 10.5L21 12L16 13.5L13.5 12L16 10.5Z" fill="#FFB300"/>
                  </svg>
                  <div>
                    <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'0.6rem', fontFamily:"'Nunito',system-ui", lineHeight:1 }}>Disponible en</div>
                    <div style={{ color:'white', fontSize:'0.9rem', fontFamily:"'Sora',system-ui", fontWeight:700, lineHeight:1.3 }}>Google Play</div>
                  </div>
                </div>
              </motion.a>

              {/* App Store — próximamente */}
              <div style={{
                display:'flex', alignItems:'center', gap:'0.6rem',
                background:'rgba(255,255,255,0.04)', border:'1.5px solid rgba(255,255,255,0.1)',
                borderRadius:'12px', padding:'0.5rem 1rem',
                opacity:0.6, cursor:'default', position:'relative',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="white"/>
                </svg>
                <div>
                  <div style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.6rem', fontFamily:"'Nunito',system-ui", lineHeight:1 }}>Próximamente en</div>
                  <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.9rem', fontFamily:"'Sora',system-ui", fontWeight:700, lineHeight:1.3 }}>App Store</div>
                </div>
                <div style={{
                  position:'absolute', top:'-8px', right:'-6px',
                  background:'#7986CB', color:'white',
                  fontSize:'0.55rem', fontWeight:700, padding:'0.1rem 0.4rem',
                  borderRadius:'99px', letterSpacing:'0.05em', textTransform:'uppercase',
                }}>Pronto</div>
              </div>

            </div>
          </div>

          {/* RIGHT: phone mockup + QR */}
          <div style={{ display:'flex', gap:'1.25rem', flexShrink:0 }} className="home-app-right">

            {/* Phone mockup flotando animado */}
            <motion.img
              animate={floatAnimation}
              src="/mobileHome.webp"
              alt="El Opositor app en móvil"
              className="home-app-phone"
              style={{
                height:'260px',
                width:'auto',
                objectFit:'contain',
                filter:'drop-shadow(-12px 16px 32px rgba(0,0,0,0.6)) drop-shadow(0 4px 12px rgba(255,179,0,0.15))',
                transform:'perspective(600px) rotateY(18deg) rotateX(4deg) rotate(-2deg)',
                userSelect:'none',
                pointerEvents:'none',
                transformOrigin:'center bottom',
              }}
            />

            {/* QR code */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.75rem' }}>
              <div style={{
                background:'white', borderRadius:'16px', padding:'12px',
                display:'flex', flexDirection:'column', alignItems:'center', gap:'0.4rem',
                boxShadow:'0 4px 24px rgba(0,0,0,0.3)',
              }}>
                <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                  <rect width="100" height="100" fill="white"/>
                  <rect x="8" y="8" width="26" height="26" rx="3" fill="#0f1429"/>
                  <rect x="12" y="12" width="18" height="18" rx="2" fill="white"/>
                  <rect x="15" y="15" width="12" height="12" rx="1" fill="#0f1429"/>
                  <rect x="66" y="8" width="26" height="26" rx="3" fill="#0f1429"/>
                  <rect x="70" y="12" width="18" height="18" rx="2" fill="white"/>
                  <rect x="73" y="15" width="12" height="12" rx="1" fill="#0f1429"/>
                  <rect x="8" y="66" width="26" height="26" rx="3" fill="#0f1429"/>
                  <rect x="12" y="70" width="18" height="18" rx="2" fill="white"/>
                  <rect x="15" y="73" width="12" height="12" rx="1" fill="#0f1429"/>
                  <rect x="42" y="8" width="5" height="5" fill="#0f1429"/>
                  <rect x="50" y="8" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="8" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="16" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="16" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="24" width="5" height="5" fill="#0f1429"/>
                  <rect x="50" y="24" width="5" height="5" fill="#0f1429"/>
                  <rect x="8" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="16" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="24" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="8" y="50" width="5" height="5" fill="#0f1429"/>
                  <rect x="24" y="50" width="5" height="5" fill="#0f1429"/>
                  <rect x="8" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="16" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="24" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="50" y="42" width="5" height="5" fill="#FFB300"/>
                  <rect x="58" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="66" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="74" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="82" y="42" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="50" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="50" width="5" height="5" fill="#FFB300"/>
                  <rect x="66" y="50" width="5" height="5" fill="#0f1429"/>
                  <rect x="82" y="50" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="50" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="74" y="58" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="66" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="66" width="5" height="5" fill="#0f1429"/>
                  <rect x="66" y="66" width="5" height="5" fill="#0f1429"/>
                  <rect x="82" y="66" width="5" height="5" fill="#0f1429"/>
                  <rect x="50" y="74" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="74" width="5" height="5" fill="#FFB300"/>
                  <rect x="74" y="74" width="5" height="5" fill="#0f1429"/>
                  <rect x="42" y="82" width="5" height="5" fill="#0f1429"/>
                  <rect x="58" y="82" width="5" height="5" fill="#0f1429"/>
                  <rect x="66" y="82" width="5" height="5" fill="#0f1429"/>
                  <rect x="82" y="82" width="5" height="5" fill="#0f1429"/>
                </svg>
                <div style={{ fontSize:'0.62rem', color:'#0f1429', fontFamily:"'Sora',system-ui", fontWeight:700, letterSpacing:'0.05em' }}>El Opositor</div>
              </div>
              <p style={{ color:'rgba(255,255,255,0.3)', fontSize:'0.7rem', textAlign:'center', margin:0, fontFamily:"'Nunito',system-ui" }}>
                Escanea para descargar
              </p>
            </div>

          </div>

        </div>
      </motion.div>

      {/* FOOTER */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ borderTop:'1px solid rgba(121,134,203,0.1)', padding:'1.5rem 1.25rem 2rem', textAlign:'center' }}
      >
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', marginBottom:'1rem' }}>
          <svg viewBox="0 0 48 48" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 5 L40 5 Q45 5 45 10 L45 32 Q45 42 24 47 Q3 42 3 32 L3 10 Q3 5 8 5 Z" fill="#283593"/>
            <path d="M8 5 L40 5 L40 13 L24 19 L8 13 Z" fill="#FFB300"/>
            <text x="24" y="36" textAnchor="middle" fill="#FFB300" fontSize="9" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
          </svg>
          <span style={{ fontFamily:"'Sora',system-ui", fontWeight:700, color:'rgba(255,255,255,0.4)', fontSize:'0.85rem' }}>El Opositor</span>
        </div>

        {/* ENLACES LEGALES */}
        <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'0.4rem 1.25rem', marginBottom:'1rem' }}>
          {[
            { label: 'Soporte', view: 'soporte', href: '/soporte' },
            { label: 'Política de Privacidad', view: 'privacidad', href: '/privacidad' },
            { label: 'Términos y Condiciones', view: 'terminos', href: '/terminos' },
            { label: 'Aviso Legal', view: 'aviso', href: '/aviso' },
          ].map(link => (
            <motion.a
              whileTap={{ scale: 0.9 }}
              key={link.view}
              href={link.href}
              onClick={(e) => {
                // Clic normal: se abre dentro de la app. Con ctrl/cmd/clic central se abre la URL real.
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                e.preventDefault();
                openLegal(link.view, link.href);
              }}
              style={{ background:'none', border:'none', color:'rgba(255,255,255,0.35)', fontSize:'0.75rem', cursor:'pointer', fontFamily:"'Nunito',system-ui", padding:'0.15rem 0', transition:'color 0.2s', textDecoration:'underline', textDecorationColor:'transparent' }}
              onMouseOver={e => e.target.style.color='rgba(255,255,255,0.7)'}
              onMouseOut={e => e.target.style.color='rgba(255,255,255,0.35)'}
            >
              {link.label}
            </motion.a>
          ))}
        </div>

        <p style={{ color:'rgba(255,255,255,0.18)', fontSize:'0.72rem', margin:0, lineHeight:1.6 }}>
          App no oficial · No afiliada a ningún organismo público · © 2026 El Opositor
        </p>
      </motion.div>

    </div>
  );
}