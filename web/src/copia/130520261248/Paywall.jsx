import React, { useState } from 'react';
<<<<<<< HEAD
import { Check, ShieldCheck, Loader2, X, Smartphone, Download, Star, QrCode } from 'lucide-react';

// ─────────────────────────────────────────────────
// Detección de plataforma
// Capacitor inyecta window.Capacitor en el webview nativo.
// En un navegador web normal esa propiedad no existe.
// ─────────────────────────────────────────────────
const isNative = window?.Capacitor?.isNativePlatform?.() ?? false;

// ─────────────────────────────────────────────────
// PANTALLA WEB: descarga la app
// ─────────────────────────────────────────────────
function WebDownloadScreen({ onClose }) {
  const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.leo.elopositor';

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; background: #0f1429; }
    * { box-sizing: border-box; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
    @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
    .wd-fadein { animation: fadeUp 0.45s ease forwards; }
    .wd-pulse { animation: pulse 2.5s ease-in-out infinite; }
    .wd-store-btn {
      display: flex; align-items: center; gap: 0.75rem;
      background: #FFB300; color: #1a1200;
      border: none; border-radius: 14px;
      padding: 1rem 1.5rem; width: 100%;
      font-family: 'Sora', system-ui; font-weight: 800; font-size: 1rem;
      cursor: pointer; transition: all 0.2s ease;
      text-decoration: none; justify-content: center;
    }
    .wd-store-btn:hover { background: #ffc929; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(255,179,0,0.3); }
    .wd-feature { display: flex; align-items: center; gap: 0.6rem; }
  `;

  const features = [
    'Más de 440 preguntas oficiales por bloques',
    'Simulacro con cronómetro y penalización real',
    'Repaso inteligente de tus fallos',
    'Estadísticas avanzadas para mejorar',
    'Actualizaciones gratuitas hasta el examen',
  ];

  return (
    <div style={{
      minHeight: '100vh', background: '#0f1429',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      padding: '2rem 1.5rem 3rem',
      fontFamily: "'Nunito', sans-serif"
    }}>
      <style>{STYLES}</style>

      <div className="wd-fadein" style={{
        background: '#18182a',
        border: '1px solid rgba(121,134,203,0.18)',
        borderRadius: '24px', overflow: 'hidden',
        width: '100%', maxWidth: '480px', position: 'relative'
      }}>

        {/* Botón cerrar */}
        {onClose && (
          <button onClick={onClose} style={{
            position: 'absolute', top: '14px', right: '14px', zIndex: 10,
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '99px', width: '34px', height: '34px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}>
            <X size={16} color="rgba(255,255,255,0.5)" />
          </button>
        )}

        {/* CABECERA */}
        <div style={{
          background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)',
          padding: '2.5rem 2rem 2rem', textAlign: 'center',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.12) 0%, transparent 60%)' }} />

          {/* Logo */}
          <div className="wd-pulse" style={{ display: 'inline-block', position: 'relative', zIndex: 1, marginBottom: '1rem' }}>
            <svg viewBox="0 0 96 96" width="80" height="80" style={{ display: 'block' }} xmlns="http://www.w3.org/2000/svg">
              <path d="M48 8 L80 8 Q90 8 90 18 L90 58 Q90 80 48 92 Q6 80 6 58 L6 18 Q6 8 16 8 Z" fill="rgba(255,255,255,0.1)"/>
              <path d="M16 8 L80 8 L80 24 L48 36 L16 24 Z" fill="#FFB300"/>
              <text x="48" y="70" textAnchor="middle" fill="#FFB300" fontSize="24" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
            </svg>
          </div>

          <h1 style={{
            fontFamily: "'Sora', system-ui", fontSize: '1.55rem', fontWeight: 800,
            color: 'white', margin: '0 0 0.5rem', position: 'relative', zIndex: 1
          }}>
            Disponible en Android
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem',
            margin: 0, position: 'relative', zIndex: 1, lineHeight: 1.5
          }}>
            El Opositor es una app nativa.<br/>
            Descárgala gratis en Google Play.
          </p>
        </div>

        {/* CUERPO */}
        <div style={{ padding: '1.75rem 2rem 2rem' }}>

          {/* FEATURES */}
          <div style={{ marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {features.map((f, i) => (
              <div key={i} className="wd-feature">
                <Check size={14} color="#4ade80" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{f}</span>
              </div>
            ))}
          </div>

          {/* SEPARADOR */}
          <div style={{
            borderTop: '1px solid rgba(255,255,255,0.07)',
            marginBottom: '1.5rem'
          }} />

          {/* RATING SOCIAL PROOF */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '0.4rem', marginBottom: '1.5rem'
          }}>
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} fill="#FFB300" color="#FFB300" />
            ))}
            <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', marginLeft: '0.25rem' }}>
              Preparación oficial para la OPE Renfe 2026
            </span>
          </div>

          {/* BOTÓN GOOGLE PLAY */}
          <a
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="wd-store-btn"
          >
            {/* Google Play icon SVG */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3.18 23.76c.38.21.82.22 1.24-.02l11.62-6.54-2.93-2.93-9.93 9.49zM.5 1.6C.19 1.97 0 2.5 0 3.14v17.72c0 .64.19 1.17.5 1.54l.08.08 9.92-9.92v-.23L.58 1.52.5 1.6zM20.07 10.33l-2.39-1.35-3.29 3.29 3.29 3.29 2.41-1.36c.69-.39.69-1.49-.02-1.87zM4.42.26L16.04 6.8l-2.93 2.93L3.18.24c.42-.24.86-.22 1.24.02z"/>
            </svg>
            Descargar en Google Play
          </a>

          {/* Aviso sutil */}
          <p style={{
            textAlign: 'center', color: 'rgba(255,255,255,0.2)',
            fontSize: '0.72rem', marginTop: '1rem', marginBottom: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
          }}>
            <ShieldCheck size={12} />
            Descarga gratuita · Suscripción gestionada por Google Play
          </p>

          {/* Botón continuar gratis en web si hay onClose */}
          {onClose && (
            <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
              <button
                onClick={onClose}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem',
                  textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.15)',
                  padding: '0.5rem', fontFamily: "'Nunito', sans-serif"
                }}
              >
                Continuar con la versión web gratuita
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────
// PANTALLA NATIVA: pago via Google Play
// ─────────────────────────────────────────────────
function NativePaywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual' }) {
  const [step, setStep] = useState('cta');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
=======
import { Check, ShieldCheck, Loader2, AlertCircle, X, Smartphone } from 'lucide-react';

export default function Paywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual' }) {
  const [step, setStep] = useState('cta');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [showClose, setShowClose] = useState(true);
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d

  const handleGooglePlayPurchase = async () => {
    if (!user) return;
    setStep('processing');
    setErrorMsg('');
    try {
<<<<<<< HEAD
=======
      // Simulación de pasarela nativa para pruebas
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d
      setTimeout(() => {
        onPaymentSuccess();
      }, 2000);
    } catch (err) {
      setErrorMsg('Error de conexión con Google Play.');
      setStep('error');
    }
  };

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; background: #0f1429; }
    * { box-sizing: border-box; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
    .pw-spin { animation: spin 1s linear infinite; }
    .pw-fadein { animation: fadeUp 0.4s ease forwards; }
    .plan-card { flex: 1; border-radius: 16px; padding: 1.25rem 1rem; cursor: pointer; text-align: center; transition: all 0.2s ease; position: relative; }
    .plan-card.active { background: rgba(255,179,0,0.1); border: 2px solid #FFB300; }
    .plan-card.inactive { background: rgba(255,255,255,0.03); border: 1.5px solid rgba(255,255,255,0.1); }
  `;

<<<<<<< HEAD
  const features = [
    'Más de 440 preguntas oficiales por bloques',
    'Simulacro con cronómetro y penalización real',
    'Repaso inteligente de tus fallos',
    'Estadísticas avanzadas para mejorar',
    'Actualizaciones gratuitas hasta el examen',
  ];
=======
  if (step === 'cta') {
    const features = [
      'Más de 440 preguntas oficiales por bloques',
      'Simulacro con cronómetro y penalización real',
      'Repaso inteligente de tus fallos',
      'Estadísticas avanzadas para mejorar',
      'Actualizaciones gratuitas hasta el examen',
    ];
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d

  if (step === 'processing') {
    return (
<<<<<<< HEAD
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <style>{STYLES}</style>
        <div style={{ background: '#18182a', borderRadius: '24px', padding: '3rem 2rem', textAlign: 'center', width: '100%', maxWidth: '440px' }}>
          <Loader2 size={48} color="#FFB300" className="pw-spin" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ color: 'white', fontFamily: "'Sora', sans-serif" }}>Abriendo Google Play...</h2>
=======
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '2rem 1.5rem 3rem', fontFamily: "'Nunito', sans-serif" }}>
        <style>{STYLES}</style>
        <div style={{ background: '#18182a', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '24px', overflow: 'hidden', width: '100%', maxWidth: '440px', position: 'relative' }} className="pw-fadein">
          
          {/* Botón X superior derecho */}
          {showClose && onClose && (
            <button onClick={onClose} style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} color="rgba(255,255,255,0.5)" />
            </button>
          )}

          {/* CABECERA */}
          <div style={{ background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', padding: '2.5rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.12) 0%, transparent 60%)' }} />
            <svg viewBox="0 0 96 96" width="72" height="72" style={{ margin: '0 auto 1rem', display: 'block', position: 'relative', zIndex: 1 }} xmlns="http://www.w3.org/2000/svg">
              <path d="M48 8 L80 8 Q90 8 90 18 L90 58 Q90 80 48 92 Q6 80 6 58 L6 18 Q6 8 16 8 Z" fill="rgba(255,255,255,0.1)"/>
              <path d="M16 8 L80 8 L80 24 L48 36 L16 24 Z" fill="#FFB300"/>
              <text x="48" y="70" textAnchor="middle" fill="#FFB300" fontSize="24" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
            </svg>
            <h1 style={{ fontFamily: "'Sora', system-ui", fontSize: '1.6rem', fontWeight: 800, color: 'white', margin: '0 0 0.4rem', position: 'relative', zIndex: 1 }}>Desbloquea tu Plaza</h1>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem', margin: 0, position: 'relative', zIndex: 1 }}>Todo lo que necesitas para conseguirla</p>
          </div>

          <div style={{ padding: '1.75rem 2rem 2rem' }}>
            {/* SELECTOR DE PLANES */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem' }}>
              {/* Tarjeta Mensual Corregida */}
              <div className={`plan-card ${selectedPlan === 'mensual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('mensual')}>
                <div style={{ color: selectedPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Mensual</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Mensual</div>
              </div>
              
              {/* Tarjeta Anual */}
              <div className={`plan-card ${selectedPlan === 'anual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('anual')}>
                <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>
                <div style={{ color: selectedPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Anual</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Anual</div>
              </div>
            </div>

            {/* FEATURES */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                  <Check size={14} color="#4ade80" style={{ marginTop: '3px' }} />
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{f}</span>
                </div>
              ))}
            </div>

            {/* BOTÓN DE COMPRA */}
            <button onClick={handleGooglePlayPurchase} style={{ width: '100%', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1.1rem', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
              <Smartphone size={18} /> Suscribirme vía Google Play
            </button>

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', marginTop: '1rem', marginBottom: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
              <ShieldCheck size={12} /> Pago seguro gestionado por Google
            </p>

            {/* NUEVO BOTÓN: SEGUIR CON VERSIÓN GRATUITA */}
            {onClose && (
              <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                <button 
                  onClick={onClose} 
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.2)', padding: '0.5rem', fontFamily: "'Nunito', sans-serif" }}
                >
                  Seguir con la versión gratuita
                </button>
              </div>
            )}
          </div>
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d
        </div>
      </div>
    );
  }

<<<<<<< HEAD
  return (
<div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '1rem 0.75rem 3rem', fontFamily: "'Nunito', sans-serif" }}>
      <style>{STYLES}</style>
      <div style={{ background: '#18182a', border: '1px solid rgba(121,134,203,0.18)', borderRadius: '24px', overflow: 'hidden', width: '100%', maxWidth: '440px', position: 'relative' }} className="pw-fadein">

        {onClose && (
          <button onClick={onClose} style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={16} color="rgba(255,255,255,0.5)" />
          </button>
        )}

        <div style={{ background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', padding: '2.5rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.12) 0%, transparent 60%)' }} />
          <svg viewBox="0 0 96 96" width="72" height="72" style={{ margin: '0 auto 1rem', display: 'block', position: 'relative', zIndex: 1 }} xmlns="http://www.w3.org/2000/svg">
            <path d="M48 8 L80 8 Q90 8 90 18 L90 58 Q90 80 48 92 Q6 80 6 58 L6 18 Q6 8 16 8 Z" fill="rgba(255,255,255,0.1)"/>
            <path d="M16 8 L80 8 L80 24 L48 36 L16 24 Z" fill="#FFB300"/>
            <text x="48" y="70" textAnchor="middle" fill="#FFB300" fontSize="24" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
          </svg>
      <h1 style={{ fontFamily: "'Sora', system-ui", fontSize: 'clamp(1.25rem, 5vw, 1.6rem)', fontWeight: 800, color: 'white', margin: '0 0 0.4rem', position: 'relative', zIndex: 1, textAlign: 'center', width: '100%' }}>Desbloquea tu Plaza</h1>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem', margin: 0, position: 'relative', zIndex: 1, textAlign: 'center', width: '100%' }}>Todo lo que necesitas para conseguirla</p>
        </div>

        <div style={{ padding: '1.75rem 2rem 2rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem' }}>
            <div className={`plan-card ${selectedPlan === 'mensual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('mensual')}>
              <div style={{ color: selectedPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Mensual</div>
              <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Mensual</div>
            </div>

            <div className={`plan-card ${selectedPlan === 'anual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('anual')}>
              <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>
              <div style={{ color: selectedPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Anual</div>
              <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Pago Anual</div>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {features.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <Check size={14} color="#4ade80" style={{ marginTop: '3px' }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{f}</span>
              </div>
            ))}
          </div>

          <button onClick={handleGooglePlayPurchase} style={{ width: '100%', background: '#FFB300', color: '#1a1200', border: 'none', borderRadius: '14px', padding: '1.1rem', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
            <Smartphone size={18} /> Suscribirme vía Google Play
          </button>

          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', marginTop: '1rem', marginBottom: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
            <ShieldCheck size={12} /> Pago seguro gestionado por Google
          </p>

          {onClose && (
            <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.2)', padding: '0.5rem', fontFamily: "'Nunito', sans-serif" }}>
                Seguir con la versión gratuita
              </button>
            </div>
          )}
=======
  if (step === 'processing') {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <style>{STYLES}</style>
        <div style={{ background: '#18182a', borderRadius: '24px', padding: '3rem 2rem', textAlign: 'center', width: '100%', maxWidth: '440px' }}>
          <Loader2 size={48} color="#FFB300" className="pw-spin" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ color: 'white', fontFamily: "'Sora', sans-serif" }}>Abriendo Google Play...</h2>
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────
// EXPORT PRINCIPAL — enruta según plataforma
// ─────────────────────────────────────────────────
export default function Paywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual' }) {
  if (!isNative) {
    return <WebDownloadScreen onClose={onClose} />;
  }

<<<<<<< HEAD
  return (
    <NativePaywall
      user={user}
      onPaymentSuccess={onPaymentSuccess}
      onClose={onClose}
      initialPlan={initialPlan}
    />
  );
}
=======
  return null;
}
>>>>>>> 852022a60aef06ab44297614b68aacfe4b46d87d
