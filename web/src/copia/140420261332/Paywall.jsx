import React, { useState, useEffect } from 'react';
import { CreditCard, Check, ShieldCheck, Loader2, AlertCircle, RefreshCw, ExternalLink, X } from 'lucide-react';

const CREATE_ORDER_URL = import.meta.env.VITE_REVOLUT_CREATE_ORDER_URL;
const VERIFY_PAYMENT_URL = import.meta.env.VITE_REVOLUT_VERIFY_PAYMENT_URL;

export default function Paywall({ user, onPaymentSuccess, onClose }) {
  const [step, setStep] = useState('cta');
  const [errorMsg, setErrorMsg] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [verifyAttempts, setVerifyAttempts] = useState(0);
  const [showClose, setShowClose] = useState(false);

  // Mostrar la X después de 3 segundos
  useEffect(() => {
    const timer = setTimeout(() => setShowClose(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Cuando el usuario vuelve desde Revolut, comprobamos el pago
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isReturn = params.get('payment') === 'success';
    const pendingOrder = localStorage.getItem('opo_pending_order');
    if (isReturn && pendingOrder && user) {
      setOrderId(pendingOrder);
      setStep('verifying');
      pollPaymentStatus(pendingOrder, 0);
    }
  }, [user]);

  const handleStartPayment = async () => {
    if (!user) return;
    setStep('creating');
    setErrorMsg('');

    try {
      const response = await fetch(CREATE_ORDER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid, email: user.email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al conectar con el servidor de pagos.');
      }

      localStorage.setItem('opo_pending_order', data.orderId);
      setOrderId(data.orderId);
      setStep('redirecting');

      setTimeout(() => {
        window.location.href = data.checkoutUrl;
      }, 1000);

    } catch (err) {
      console.error('Error creando orden:', err);
      setErrorMsg(err.message || 'Error de conexión. Por favor, inténtalo de nuevo.');
      setStep('error');
    }
  };

  const pollPaymentStatus = async (oId, attempts) => {
    if (attempts >= 12) {
      setStep('error');
      setErrorMsg('No hemos podido confirmar tu pago automáticamente. Si ya pagaste, escríbenos a perezperezleocadio@gmail.com con el comprobante.');
      return;
    }

    setVerifyAttempts(attempts + 1);

    try {
      const response = await fetch(`${VERIFY_PAYMENT_URL}?orderId=${oId}&uid=${user.uid}`);
      const data = await response.json();

      if (data.isPaid) {
        localStorage.removeItem('opo_pending_order');
        window.history.replaceState({}, '', window.location.pathname);
        onPaymentSuccess();
        return;
      }

      setTimeout(() => pollPaymentStatus(oId, attempts + 1), 5000);
    } catch (err) {
      setTimeout(() => pollPaymentStatus(oId, attempts + 1), 5000);
    }
  };

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; background: #0f1429; }
    * { box-sizing: border-box; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    .pw-spin { animation: spin 1s linear infinite; }
    .pw-pulse { animation: pulse 1.5s ease-in-out infinite; }
    .pw-fadein { animation: fadeUp 0.5s ease forwards; }
    .pw-close-btn { animation: fadeIn 0.4s ease forwards; }
    .pw-close-btn:hover { background: rgba(255,255,255,0.15) !important; }
    .pw-limited:hover { color: rgba(255,255,255,0.6) !important; }
  `;

  const screenStyle = {
    minHeight: '100vh',
    background: '#0f1429',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem',
    fontFamily: "'Nunito', system-ui, sans-serif",
  };

  const cardStyle = {
    background: '#18182a',
    border: '1px solid rgba(121,134,203,0.18)',
    borderRadius: '24px',
    overflow: 'hidden',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    position: 'relative',
  };

  const btnGoldStyle = {
    width: '100%',
    background: '#FFB300',
    color: '#1a1200',
    border: 'none',
    borderRadius: '14px',
    padding: '1.1rem',
    fontFamily: "'Sora', system-ui",
    fontWeight: 800,
    fontSize: '1.05rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.6rem',
    transition: 'all 0.2s',
  };

  // Botón X compartido por todas las pantallas
  const CloseButton = () =>
    showClose && onClose ? (
      <button
        className="pw-close-btn"
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          zIndex: 10,
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '99px',
          width: '34px',
          height: '34px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'background 0.2s',
        }}
      >
        <X size={16} color="rgba(255,255,255,0.5)" />
      </button>
    ) : null;

  if (step === 'cta') {
    const features = [
      'Más de 440 preguntas oficiales por bloques',
      'Simulacro con cronómetro y penalización real',
      'Repaso inteligente de tus fallos',
      'Estadísticas avanzadas para mejorar',
      'Actualizaciones gratuitas hasta el examen',
    ];

    return (
      <div style={screenStyle}>
        <style>{STYLES}</style>
        <div style={cardStyle} className="pw-fadein">
          <CloseButton />

          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)', padding: '2.5rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(255,179,0,0.12) 0%, transparent 60%)' }} />
            <svg viewBox="0 0 96 96" width="72" height="72" style={{ margin: '0 auto 1rem', display: 'block', position: 'relative', zIndex: 1 }} xmlns="http://www.w3.org/2000/svg">
              <path d="M48 8 L80 8 Q90 8 90 18 L90 58 Q90 80 48 92 Q6 80 6 58 L6 18 Q6 8 16 8 Z" fill="rgba(255,255,255,0.1)"/>
              <path d="M16 8 L80 8 L80 24 L48 36 L16 24 Z" fill="#FFB300"/>
              <text x="48" y="70" textAnchor="middle" fill="#FFB300" fontSize="24" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
            </svg>
            <h1 style={{ fontFamily: "'Sora', system-ui", fontSize: '1.6rem', fontWeight: 800, color: 'white', margin: '0 0 0.4rem', position: 'relative', zIndex: 1 }}>
              Desbloquea tu Plaza
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem', margin: 0, position: 'relative', zIndex: 1 }}>
              Todo lo que necesitas para conseguirla
            </p>
          </div>

          {/* Body */}
          <div style={{ padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ fontFamily: "'Sora', system-ui", fontSize: '3rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>
                14,99<span style={{ fontSize: '1.4rem', color: 'rgba(255,255,255,0.4)' }}>€</span>
              </div>
              <div style={{ display: 'inline-block', background: 'rgba(255,179,0,0.12)', color: '#FFB300', border: '1px solid rgba(255,179,0,0.25)', borderRadius: '99px', padding: '0.3rem 0.9rem', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.5rem' }}>
                Pago único · Acceso de por vida
              </div>
            </div>

            <div style={{ marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                  <div style={{ width: '20px', height: '20px', background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                    <Check size={11} color="#4ade80" strokeWidth={3} />
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', lineHeight: 1.5 }}>{f}</span>
                </div>
              ))}
            </div>

            <button style={btnGoldStyle} onClick={handleStartPayment}>
              <CreditCard size={20} />
              Pagar con Revolut — 14,99€
            </button>

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem', margin: '1rem 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={13} /> Pago seguro procesado por Revolut
            </p>

            {/* Acceso limitado */}
            {onClose && (
              <p style={{ textAlign: 'center', marginTop: '1.25rem', marginBottom: 0 }}>
                <button
                  className="pw-limited"
                  onClick={onClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'rgba(255,255,255,0.3)',
                    fontSize: '0.8rem',
                    textDecoration: 'underline',
                    textDecorationColor: 'rgba(255,255,255,0.15)',
                    transition: 'color 0.2s',
                    padding: 0,
                  }}
                >
                  Continuar con acceso limitado
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'creating') {
    return (
      <div style={screenStyle}>
        <style>{STYLES}</style>
        <div style={{ ...cardStyle, padding: '3rem 2rem', textAlign: 'center' }} className="pw-fadein">
          <CloseButton />
          <Loader2 size={48} color="#FFB300" style={{ margin: '0 auto 1.5rem', display: 'block' }} className="pw-spin" />
          <h2 style={{ fontFamily: "'Sora', system-ui", color: 'white', fontWeight: 700, marginBottom: '0.5rem' }}>Preparando tu pago…</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>Conectando con Revolut de forma segura</p>
        </div>
      </div>
    );
  }

  if (step === 'redirecting') {
    return (
      <div style={screenStyle}>
        <style>{STYLES}</style>
        <div style={{ ...cardStyle, padding: '3rem 2rem', textAlign: 'center' }} className="pw-fadein">
          <CloseButton />
          <ExternalLink size={48} color="#FFB300" style={{ margin: '0 auto 1.5rem', display: 'block' }} className="pw-pulse" />
          <h2 style={{ fontFamily: "'Sora', system-ui", color: 'white', fontWeight: 700, marginBottom: '0.5rem' }}>Redirigiendo a Revolut…</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>Serás redirigido en un momento a la pasarela de pago segura.</p>
        </div>
      </div>
    );
  }

  if (step === 'verifying') {
    return (
      <div style={screenStyle}>
        <style>{STYLES}</style>
        <div style={{ ...cardStyle, padding: '3rem 2rem', textAlign: 'center' }} className="pw-fadein">
          <CloseButton />
          <RefreshCw size={48} color="#4ade80" style={{ margin: '0 auto 1.5rem', display: 'block' }} className="pw-spin" />
          <h2 style={{ fontFamily: "'Sora', system-ui", color: 'white', fontWeight: 700, marginBottom: '0.5rem' }}>Confirmando tu pago…</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Verificando con Revolut ({verifyAttempts}/12)
          </p>
          <div style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', margin: 0, lineHeight: 1.6 }}>
              No cierres esta ventana. La activación es automática en unos segundos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div style={screenStyle}>
        <style>{STYLES}</style>
        <div style={{ ...cardStyle, padding: '3rem 2rem', textAlign: 'center' }} className="pw-fadein">
          <CloseButton />
          <AlertCircle size={48} color="#f87171" style={{ margin: '0 auto 1.5rem', display: 'block' }} />
          <h2 style={{ fontFamily: "'Sora', system-ui", color: 'white', fontWeight: 700, marginBottom: '0.75rem' }}>Algo ha fallado</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            {errorMsg}
          </p>
          <button style={btnGoldStyle} onClick={() => { setStep('cta'); setErrorMsg(''); setOrderId(null); }}>
            Intentar de nuevo
          </button>
          <p style={{ marginTop: '1rem', color: 'rgba(255,255,255,0.25)', fontSize: '0.78rem' }}>
            ¿Problemas? <a href="mailto:perezperezleocadio@gmail.com" style={{ color: '#FFB300', textDecoration: 'none' }}>perezperezleocadio@gmail.com</a>
          </p>
        </div>
      </div>
    );
  }

  return null;
}
