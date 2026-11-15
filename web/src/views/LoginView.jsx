import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, KeyRound, Loader2 } from 'lucide-react';
import { OpoModal } from '../components/OpoModal';

const LogoSVG = () => (
  <svg viewBox="0 0 72 72" width="64" height="64" style={{ margin: '0 auto 1rem', display: 'block' }} xmlns="http://www.w3.org/2000/svg">
    <path d="M36 8 L58 8 Q64 8 64 14 L64 46 Q64 60 36 68 Q8 60 8 46 L8 14 Q8 8 14 8 Z" fill="#1a237e"/>
    <path d="M14 8 L58 8 L58 19 L36 27 L14 19 Z" fill="#FFB300"/>
    <text x="36" y="52" textAnchor="middle" fill="#FFB300" fontSize="18" fontWeight="800" fontFamily="'Sora',system-ui">OPO</text>
  </svg>
);

export const LoginView = ({
  globalStyles,
  modal,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  isLoginView,
  setIsLoginView,
  authError,
  isAuthenticating,
  handleAuth,
  pendingVerification,
  setPendingVerification,
  isForgotPassword,
  setIsForgotPassword,
  forgotEmail,
  setForgotEmail,
  forgotMessage,
  setForgotMessage,
  isSendingReset,
  handleForgotPassword,
  registerStep,
  setRegisterStep,
  registerProfile,
  setRegisterProfile,
  setCurrentView
}) => {
  // Verificación de email pendiente tras el registro
  if (pendingVerification) {
    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <style>{globalStyles}</style>
          <div className="opo-card" style={{ maxWidth: '420px', width: '100%' }}>
            <div style={{ textAlign: 'center', padding: '2.5rem 2rem 2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
              <h2 className="opo-title" style={{ color: 'white', fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                Confirma tu correo
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Te hemos enviado un enlace de verificación a <strong style={{ color: 'rgba(255,255,255,0.8)' }}>{email}</strong>. Revisa tu bandeja de entrada y la carpeta de spam.
              </p>
              <div style={{ background: 'rgba(40,53,147,0.3)', border: '1px solid rgba(121,134,203,0.2)', borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1.5rem', fontSize: '0.83rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
                Una vez verificado tu correo, vuelve aquí e inicia sesión normalmente.
              </div>
              <button onClick={() => { setPendingVerification(false); setIsLoginView(true); }}
                className="opo-btn-gold" style={{ width: '100%', padding: '0.95rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                Ir a Iniciar sesión
              </button>
            </div>
          </div>
        </div>
        <OpoModal modal={modal} />
      </>
    );
  }

  // Recuperar contraseña
  if (isForgotPassword) {
    return (
      <>
        <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <style>{globalStyles}</style>
          <div className="opo-card" style={{ maxWidth: '420px', width: '100%' }}>
            <div className="opo-header" style={{ textAlign: 'center', padding: '2.5rem 2rem 1.5rem' }}>
              <LogoSVG />
              <h1 className="opo-title" style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.3rem' }}>Recuperar contraseña</h1>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.83rem', margin: 0 }}>Te enviaremos un enlace a tu correo</p>
            </div>

            <div style={{ padding: '1.5rem 2rem 2rem' }}>
              {forgotMessage.text && (
                <div style={{
                  background: forgotMessage.type === 'success' ? 'rgba(74,222,128,0.1)' : 'rgba(226,75,74,0.12)',
                  border: `1px solid ${forgotMessage.type === 'success' ? 'rgba(74,222,128,0.3)' : 'rgba(226,75,74,0.3)'}`,
                  borderRadius: '10px', padding: '0.75rem 1rem',
                  color: forgotMessage.type === 'success' ? '#86efac' : '#f87171',
                  fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center', lineHeight: 1.5
                }}>
                  {forgotMessage.text}
                </div>
              )}

              <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                    className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="tu@email.com" />
                </div>
                <button type="submit" disabled={isSendingReset} className="opo-btn-gold"
                  style={{ padding: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  {isSendingReset ? <Loader2 size={18} className="opo-spin" /> : 'Enviar enlace de recuperación'}
                </button>
              </form>

              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginTop: '1.25rem' }}>
                <button onClick={() => { setIsForgotPassword(false); setForgotMessage({ type: '', text: '' }); setForgotEmail(''); }}
                  style={{ background: 'none', border: 'none', color: '#FFB300', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>
                  ← Volver al inicio de sesión
                </button>
              </p>
            </div>
          </div>
        </div>
        <OpoModal modal={modal} />
      </>
    );
  }

  // Login / Registro normal
  return (
    <>
      <div className="opo-screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <style>{globalStyles}</style>
        <button onClick={() => setCurrentView('home')}
          style={{ position: 'absolute', top: '1.25rem', left: '1.25rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 0.9rem', color: 'rgba(255,255,255,0.55)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', fontFamily: "'Nunito', system-ui", fontWeight: 700, zIndex: 10 }}>
          ← Volver
        </button>
        <motion.div
          className="opo-card"
          style={{ maxWidth: '420px', width: '100%' }}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="opo-header" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
            <LogoSVG />
            <h1 className="opo-title" style={{ fontSize: '1.9rem', fontWeight: 800, margin: '0 0 0.3rem', letterSpacing: '-0.03em' }}>El Opositor</h1>
            <p style={{ color: '#FFB300', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>El Opositor</p>
          </div>

          <div style={{ padding: '2rem' }}>

            {/* Indicador de paso (solo en registro) */}
            {!isLoginView && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {[1, 2].map(n => (
                  <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '99px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: registerStep >= n ? '#FFB300' : 'rgba(255,255,255,0.08)',
                      color: registerStep >= n ? '#1a1200' : 'rgba(255,255,255,0.3)',
                      fontSize: '0.8rem', fontWeight: 800, transition: 'all 0.3s',
                      fontFamily: "'Sora', system-ui",
                    }}>{n}</div>
                    {n < 2 && <div style={{ width: '32px', height: '2px', background: registerStep > 1 ? '#FFB300' : 'rgba(255,255,255,0.1)', transition: 'all 0.3s', borderRadius: '2px' }} />}
                  </div>
                ))}
              </div>
            )}

            <h2 className="opo-title" style={{ color: 'white', fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', textAlign: 'center' }}>
              {isLoginView ? 'Inicia sesión' : (registerStep === 1 ? 'Crea tu cuenta gratis' : 'Cuéntanos un poco')}
            </h2>

            {authError && (
              <div style={{ background: 'rgba(226,75,74,0.12)', border: '1px solid rgba(226,75,74,0.3)', borderRadius: '10px', padding: '0.75rem 1rem', color: '#f87171', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>

              {/* LOGIN o REGISTRO PASO 1 */}
              {(isLoginView || registerStep === 1) && (
                <>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                      className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="tu@email.com" />
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                      className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="••••••••" minLength={6} />
                  </div>
                  {!isLoginView && (
                    <div style={{ position: 'relative' }}>
                      <KeyRound size={16} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                      <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                        className="opo-input" style={{ paddingLeft: '2.5rem', borderColor: confirmPassword && confirmPassword !== password ? 'rgba(248,113,113,0.5)' : '' }}
                        placeholder="Repite la contraseña" minLength={6} />
                      {confirmPassword && confirmPassword !== password && (
                        <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: '#f87171' }}>✗</span>
                      )}
                      {confirmPassword && confirmPassword === password && (
                        <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: '#4ade80' }}>✓</span>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* REGISTRO PASO 2: PERFIL */}
              {!isLoginView && registerStep === 2 && (
                <>
                  {/* Nombre */}
                  <div style={{ position: 'relative' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    <input type="text" value={registerProfile.nombre} onChange={e => setRegisterProfile(p => ({ ...p, nombre: e.target.value }))}
                      className="opo-input" style={{ paddingLeft: '2.5rem' }} placeholder="Tu nombre (opcional)" />
                  </div>

                  {/* ¿Qué oposición? */}
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Qué oposición te interesa? <span style={{ color: 'rgba(255,255,255,0.25)', fontWeight: 400, textTransform: 'none' }}>(puedes elegir varias)</span></p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {['Renfe OPE Comercial', 'LogiRAIL', 'ADIF', 'AGE / Estado', 'Sanidad', 'Educación', 'Otra'].map(op => {
                        const sel = registerProfile.oposiciones.includes(op);
                        return (
                          <button key={op} type="button" onClick={() => setRegisterProfile(p => ({ ...p, oposiciones: sel ? p.oposiciones.filter(x => x !== op) : [...p.oposiciones, op] }))}
                            style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                              background: sel ? 'rgba(255,179,0,0.15)' : 'rgba(255,255,255,0.05)',
                              borderColor: sel ? 'rgba(255,179,0,0.5)' : 'rgba(255,255,255,0.1)',
                              color: sel ? '#FFB300' : 'rgba(255,255,255,0.45)',
                            }}>{sel ? '✓ ' : ''}{op}</button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ¿Cuándo es tu examen? */}
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Cuánto tiempo tienes hasta el examen?</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {['Menos de 3 meses', '3–6 meses', 'Más de 6 meses', 'No lo sé'].map(t => (
                        <button key={t} type="button" onClick={() => setRegisterProfile(p => ({ ...p, tiempoExamen: t }))}
                          style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                            background: registerProfile.tiempoExamen === t ? 'rgba(121,134,203,0.2)' : 'rgba(255,255,255,0.05)',
                            borderColor: registerProfile.tiempoExamen === t ? 'rgba(121,134,203,0.5)' : 'rgba(255,255,255,0.1)',
                            color: registerProfile.tiempoExamen === t ? '#9fa8da' : 'rgba(255,255,255,0.45)',
                          }}>{t}</button>
                      ))}
                    </div>
                  </div>

                  {/* ¿Cuántas horas estudias? */}
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>¿Cuántas horas estudias al día?</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {['Menos de 1h', '1–2 horas', '2–4 horas', 'Más de 4h'].map(h => (
                        <button key={h} type="button" onClick={() => setRegisterProfile(p => ({ ...p, horasEstudio: h }))}
                          style={{ padding: '0.4rem 0.8rem', borderRadius: '99px', border: '1px solid', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', fontFamily: "'Nunito', system-ui",
                            background: registerProfile.horasEstudio === h ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.05)',
                            borderColor: registerProfile.horasEstudio === h ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)',
                            color: registerProfile.horasEstudio === h ? '#4ade80' : 'rgba(255,255,255,0.45)',
                          }}>{h}</button>
                      ))}
                    </div>
                  </div>

                  {/* Volver al paso 1 */}
                  <button type="button" onClick={() => { setRegisterStep(1); }}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '0.82rem', textAlign: 'left', padding: 0 }}>
                    ← Volver
                  </button>
                </>
              )}

              <button type="submit" disabled={isAuthenticating} className="opo-btn-gold"
                style={{ padding: '0.95rem', marginTop: '0.3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                {isAuthenticating
                  ? <Loader2 size={18} className="opo-spin" />
                  : isLoginView ? 'Entrar al Simulador'
                  : registerStep === 1 ? 'Continuar →'
                  : 'Crear mi cuenta'}
              </button>
            </form>

            {isLoginView && (
              <p style={{ textAlign: 'center', marginTop: '0.9rem' }}>
                <button onClick={() => { setIsForgotPassword(true); setForgotMessage({ type: '', text: '' }); }}
                  style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem' }}>
                  ¿Olvidaste tu contraseña?
                </button>
              </p>
            )}

            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginTop: '0.75rem' }}>
              {isLoginView ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
              <button onClick={() => { setIsLoginView(!isLoginView); setRegisterStep(1); setConfirmPassword(''); setRegisterProfile({ nombre: '', oposiciones: [], tiempoExamen: '', horasEstudio: '' }); }}
                style={{ background: 'none', border: 'none', color: '#FFB300', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>
                {isLoginView ? 'Regístrate' : 'Inicia sesión'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
      <OpoModal modal={modal} />
    </>
  );
};
