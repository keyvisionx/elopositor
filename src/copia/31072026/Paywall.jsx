import React, { useState } from 'react';
import { Check, ShieldCheck, Loader2, AlertCircle, X, Smartphone } from 'lucide-react';

export default function Paywall({ user, onPaymentSuccess, onClose, initialPlan = 'anual', onNavigate }) {
  const [step, setStep] = useState('cta');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [showClose, setShowClose] = useState(true);

  const handleGooglePlayPurchase = async () => {
    if (!user) return;
    setStep('processing');
    setErrorMsg('');
    try {
      if (import.meta.env.DEV) {
        // DEV ONLY: Simulación para testing local
        setTimeout(() => {
          onPaymentSuccess();
        }, 2000);
      } else {
        // PRODUCTION: Integración real con Google Play IAP
        // TODO: Implementar integración con capacitor-play-billing o similar
        setErrorMsg('Sistema de pagos en mantenimiento. Por favor, intenta más tarde.');
        setStep('error');
      }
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

  if (step === 'cta') {
    const features = [
      'Más de 440 preguntas oficiales por bloques',
      'Simulacro con cronómetro y penalización real',
      'Repaso inteligente de tus fallos',
      'Estadísticas avanzadas para mejorar',
      'Actualizaciones gratuitas hasta el examen',
    ];

    return (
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
              {/* Tarjeta Mensual */}
              <div className={`plan-card ${selectedPlan === 'mensual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('mensual')}>
                <div style={{ color: selectedPlan === 'mensual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Mensual</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>2,99€</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Se renueva cada mes</div>
              </div>

              {/* Tarjeta Anual */}
              <div className={`plan-card ${selectedPlan === 'anual' ? 'active' : 'inactive'}`} onClick={() => setSelectedPlan('anual')}>
                <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#FFB300', color: '#1a1200', fontSize: '0.6rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: '99px' }}>RECOMENDADO</div>
                <div style={{ color: selectedPlan === 'anual' ? '#FFB300' : 'rgba(255,255,255,0.6)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Anual</div>
                <div style={{ fontFamily: "'Sora', system-ui", fontSize: '1.7rem', fontWeight: 800, color: 'white', margin: '0.3rem 0' }}>14,99€</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }}>Se renueva cada año</div>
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

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', marginTop: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
              <ShieldCheck size={12} /> Pago seguro gestionado por Google
            </p>

            {/* INFORMACIÓN DE CANCELACIÓN (REQUISITO GOOGLE PLAY) */}
            <div style={{ background: 'rgba(255,179,0,0.05)', border: '1px solid rgba(255,179,0,0.2)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem' }}>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: 600, margin: '0 0 0.6rem', textTransform: 'uppercase' }}>Información importante</p>
              <ul style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.75rem', margin: 0, paddingLeft: '1.2rem', lineHeight: '1.5' }}>
                <li>La suscripción se renueva automáticamente al final de cada período</li>
                <li><strong>Para cancelar:</strong> Abre Google Play Store → Mi perfil → Suscripciones → Selecciona "El Opositor" → Cancela</li>
                <li>Puedes cambiar o cancelar en cualquier momento sin penalización</li>
                <li>El acceso continúa hasta el final del período pagado</li>
              </ul>
            </div>

            {/* SEGUIR CON VERSIÓN GRATUITA */}
            {onClose && (
              <div style={{ textAlign: 'center', marginTop: '1.25rem', marginBottom: '0.75rem' }}>
                <button
                  onClick={onClose}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.2)', padding: '0.5rem', fontFamily: "'Nunito', sans-serif" }}
                >
                  Seguir con la versión gratuita
                </button>
              </div>
            )}

            {/* ENLACES LEGALES */}
            <div style={{ textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '0.65rem' }}>
                <button onClick={() => onNavigate && onNavigate('terminos')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', textDecoration: 'none', cursor: 'pointer', fontSize: 'inherit', fontFamily: 'inherit' }}>Términos</button>
                <span style={{ color: 'rgba(255,255,255,0.2)' }}>•</span>
                <button onClick={() => onNavigate && onNavigate('privacidad')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', textDecoration: 'none', cursor: 'pointer', fontSize: 'inherit', fontFamily: 'inherit' }}>Privacidad</button>
                <span style={{ color: 'rgba(255,255,255,0.2)' }}>•</span>
                <button onClick={() => onNavigate && onNavigate('aviso')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', textDecoration: 'none', cursor: 'pointer', fontSize: 'inherit', fontFamily: 'inherit' }}>Aviso Legal</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div style={{ minHeight: '100vh', background: '#0f1429', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <style>{STYLES}</style>
        <div style={{ background: '#18182a', borderRadius: '24px', padding: '3rem 2rem', textAlign: 'center', width: '100%', maxWidth: '440px' }}>
          <Loader2 size={48} color="#FFB300" className="pw-spin" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ color: 'white', fontFamily: "'Sora', sans-serif" }}>Abriendo Google Play...</h2>
        </div>
      </div>
    );
  }

  return null;
}