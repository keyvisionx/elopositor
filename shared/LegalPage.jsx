import React from 'react';
import { ArrowLeft } from 'lucide-react';

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
  html, body { overflow-x: hidden; margin: 0; padding: 0; background: #0f1429; }
  * { box-sizing: border-box; min-width: 0; }
  .lp-screen { min-height: 100vh; background: #0f1429; font-family: 'Nunito', system-ui, sans-serif; color: rgba(255,255,255,0.75); padding: 0; }
  .lp-nav { display: flex; align-items: center; gap: 0.75rem; padding: 1rem 1.25rem; background: rgba(15,20,41,0.95); border-bottom: 1px solid rgba(121,134,203,0.12); position: sticky; top: 0; z-index: 100; backdrop-filter: blur(12px); }
  .lp-back { background: rgba(255,255,255,0.06); border: none; border-radius: 10px; padding: 0.5rem 0.9rem; color: rgba(255,255,255,0.6); cursor: pointer; display: flex; align-items: center; gap: 0.4rem; font-family: 'Nunito', system-ui; font-size: 0.85rem; font-weight: 700; transition: background 0.2s; }
  .lp-back:hover { background: rgba(255,255,255,0.1); color: white; }
  .lp-logo-text { font-family: 'Sora', system-ui; font-weight: 800; font-size: 1rem; color: white; }
  .lp-logo-dot { color: #FFB300; }
  .lp-body { max-width: 680px; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  .lp-title { font-family: 'Sora', system-ui; font-size: 1.7rem; font-weight: 800; color: white; margin: 0 0 0.4rem; letter-spacing: -0.02em; }
  .lp-updated { color: rgba(255,255,255,0.3); font-size: 0.78rem; margin: 0 0 2rem; }
  .lp-section { margin-bottom: 2rem; }
  .lp-h2 { font-family: 'Sora', system-ui; font-size: 1rem; font-weight: 700; color: #FFB300; margin: 0 0 0.6rem; text-transform: uppercase; letter-spacing: 0.06em; }
  .lp-p { font-size: 0.9rem; line-height: 1.75; margin: 0 0 0.75rem; color: rgba(255,255,255,0.65); }
  .lp-ul { padding-left: 1.25rem; margin: 0 0 0.75rem; }
  .lp-ul li { font-size: 0.9rem; line-height: 1.75; color: rgba(255,255,255,0.65); margin-bottom: 0.3rem; }
  .lp-divider { height: 1px; background: rgba(121,134,203,0.12); margin: 1.5rem 0; }
  .lp-highlight { background: rgba(40,53,147,0.3); border-left: 3px solid #7986CB; border-radius: 0 10px 10px 0; padding: 0.9rem 1rem; margin-bottom: 1rem; }
  .lp-highlight p { margin: 0; font-size: 0.88rem; color: rgba(255,255,255,0.7); line-height: 1.65; }
  .lp-email { color: #FFB300; font-weight: 700; text-decoration: none; }
  .lp-email:hover { text-decoration: underline; }
`;

export default function LegalPage({ title, updated, children, onBack }) {
  // Abrir siempre desde arriba
  React.useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="lp-screen">
      <style>{STYLES}</style>
      <nav className="lp-nav">
        <button className="lp-back" onClick={onBack}>
          <ArrowLeft size={15} /> Volver
        </button>
        <span className="lp-logo-text">El Opositor<span className="lp-logo-dot">.</span></span>
      </nav>
      <div className="lp-body">
        <h1 className="lp-title">{title}</h1>
        <p className="lp-updated">Última actualización: {updated}</p>
        {children}
      </div>
    </div>
  );
}
