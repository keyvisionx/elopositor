// CSS global compartido por todas las vistas de la app.
const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Nunito:wght@400;600;700&display=swap');
    html, body { overflow-x: hidden; max-width: 100vw; margin: 0; padding: 0; }
    * { box-sizing: border-box; min-width: 0; }
    body { font-family: 'Nunito', system-ui, sans-serif; }
    .opo-title { font-family: 'Sora', system-ui; }
    @keyframes opoSpin { to { transform: rotate(360deg); } }
    @keyframes opoPulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes toastSlideUp { from { opacity:0; transform:translateX(-50%) translateY(20px) scale(0.95); } to { opacity:1; transform:translateX(-50%) translateY(0) scale(1); } }
    .opo-streak-toast { position:fixed; bottom:6rem; left:50%; transform:translateX(-50%); z-index:500; background:linear-gradient(135deg,rgba(255,179,0,0.97),rgba(255,140,0,0.97)); border-radius:99px; padding:0.65rem 1.4rem; display:flex; align-items:center; gap:0.5rem; font-family:'Sora',system-ui; font-weight:800; font-size:0.88rem; color:#1a1200; box-shadow:0 8px 32px rgba(255,179,0,0.45); animation:toastSlideUp 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards; white-space:nowrap; pointer-events:none; }
    .opo-spin { animation: opoSpin 1s linear infinite; }
    .opo-pulse { animation: opoPulse 2s ease-in-out infinite; }
    .opo-card { background: #161d35; border-radius: 24px; border: 1px solid rgba(121,134,203,0.18); overflow: hidden; }
    .opo-card-white { background: #1e2642; border-radius: 20px; border: 1px solid rgba(121,134,203,0.15); }
    .opo-header { background: #283593; padding: 1.5rem 1.25rem; color: white; }
    .opo-btn-primary { background: #283593; color: white; font-family: 'Sora', system-ui; font-weight: 700; border: none; border-radius: 14px; cursor: pointer; transition: background 0.2s, transform 0.1s; }
    .opo-btn-primary:hover:not(:disabled) { background: #1a237e; transform: translateY(-1px); }
    .opo-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .opo-btn-gold { background: #FFB300; color: #1a1200; font-family: 'Sora', system-ui; font-weight: 800; border: none; border-radius: 14px; cursor: pointer; transition: background 0.2s, transform 0.1s; }
    .opo-btn-gold:hover:not(:disabled) { background: #FFC933; transform: translateY(-1px); }
    .opo-btn-gold:disabled { opacity: 0.5; cursor: not-allowed; }
    .opo-btn-outline { background: transparent; color: #7986CB; font-family: 'Sora', system-ui; font-weight: 700; border: 1.5px solid rgba(121,134,203,0.4); border-radius: 14px; cursor: pointer; transition: all 0.2s; }
    .opo-btn-outline:hover { background: rgba(121,134,203,0.1); border-color: #7986CB; }
    .opo-btn-danger { background: rgba(226,75,74,0.15); color: #f87171; font-family: 'Sora', system-ui; font-weight: 700; border: 1.5px solid rgba(226,75,74,0.3); border-radius: 14px; cursor: pointer; transition: all 0.2s; }
    .opo-btn-danger:hover:not(:disabled) { background: rgba(226,75,74,0.25); }
    .opo-btn-danger:disabled { opacity: 0.4; cursor: not-allowed; }
    .opo-input { background: rgba(255,255,255,0.06); border: 1.5px solid rgba(121,134,203,0.25); border-radius: 12px; color: white; padding: 0.75rem 1rem; font-family: 'Nunito', system-ui; font-size: 0.95rem; outline: none; width: 100%; transition: border-color 0.2s; }
    .opo-input:focus { border-color: #7986CB; }
    .opo-input::placeholder { color: rgba(255,255,255,0.25); }
    .opo-stat { background: rgba(40,53,147,0.35); border-radius: 12px; border: 1px solid rgba(121,134,203,0.15); padding: 0.6rem 0.3rem; text-align: center; overflow: hidden; }
    .opo-stat-label { color: rgba(255,255,255,0.4); font-size: 0.58rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; display: block; margin-bottom: 0.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .opo-stat-value { font-family: 'Sora', system-ui; font-size: 1.2rem; font-weight: 800; color: white; line-height: 1; }
    .opo-badge { display: inline-flex; align-items: center; font-size: 0.68rem; font-weight: 700; padding: 0.25rem 0.65rem; border-radius: 99px; letter-spacing: 0.06em; text-transform: uppercase; }
    .opo-badge-gold { background: rgba(255,179,0,0.15); color: #FFB300; border: 1px solid rgba(255,179,0,0.3); }
    .opo-badge-blue { background: rgba(40,53,147,0.5); color: #7986CB; border: 1px solid rgba(121,134,203,0.3); }
    .opo-badge-red { background: rgba(226,75,74,0.15); color: #f87171; border: 1px solid rgba(226,75,74,0.3); }
    .opo-badge-green { background: rgba(99,153,34,0.15); color: #86efac; border: 1px solid rgba(99,153,34,0.3); }
    .opo-divider { height: 1px; background: rgba(121,134,203,0.12); margin: 1.5rem 0; }
    .opo-logo { display: flex; align-items: center; gap: 0.65rem; }
    .opo-logo-text { font-family: 'Sora', system-ui; font-size: 1.25rem; font-weight: 800; color: white; letter-spacing: -0.02em; }
    .opo-logo-dot { color: #FFB300; }
    select.opo-input option { background: #1e2642; color: white; }
    .opo-progress-bar { height: 6px; background: rgba(121,134,203,0.15); border-radius: 99px; overflow: hidden; }
    .opo-progress-fill { height: 100%; background: #283593; border-radius: 99px; transition: width 0.5s ease; }
    .opo-answer-btn { width: 100%; text-align: left; padding: 1rem 1.1rem; border-radius: 14px; border: 1.5px solid rgba(121,134,203,0.2); background: rgba(40,53,147,0.15); color: rgba(255,255,255,0.8); font-family: 'Nunito', system-ui; font-size: 0.95rem; cursor: pointer; transition: all 0.18s; display: flex; align-items: flex-start; gap: 0.75rem; }
    .opo-answer-btn:hover:not(:disabled) { border-color: #7986CB; background: rgba(40,53,147,0.35); color: white; }
    .opo-answer-btn.selected { border-color: #283593; background: rgba(40,53,147,0.5); color: white; font-weight: 700; }
    .opo-answer-btn.correct { border-color: #4ade80; background: rgba(74,222,128,0.08); color: #86efac; font-weight: 700; }
    .opo-answer-btn.incorrect { border-color: #f87171; background: rgba(248,113,113,0.08); color: #fca5a5; font-weight: 700; }
    .opo-answer-btn.disabled { opacity: 0.35; cursor: not-allowed; }
    .opo-letter { width: 30px; height: 30px; min-width: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.8rem; background: rgba(121,134,203,0.2); color: #7986CB; transition: all 0.18s; font-family: 'Sora', system-ui; }
    .opo-answer-btn:hover:not(:disabled) .opo-letter { background: #283593; color: white; }
    .opo-answer-btn.selected .opo-letter { background: #283593; color: white; }
    .opo-answer-btn.correct .opo-letter { background: rgba(74,222,128,0.2); color: #4ade80; }
    .opo-answer-btn.incorrect .opo-letter { background: rgba(248,113,113,0.2); color: #f87171; }
    .opo-timer-ok { font-family: 'Sora', system-ui; font-weight: 700; color: #7986CB; background: rgba(40,53,147,0.3); border: 1.5px solid rgba(121,134,203,0.25); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; }
    .opo-timer-warn { font-family: 'Sora', system-ui; font-weight: 700; color: #f87171; background: rgba(248,113,113,0.1); border: 1.5px solid rgba(248,113,113,0.35); border-radius: 10px; padding: 0.35rem 0.75rem; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; animation: opoPulse 1.5s ease-in-out infinite; }
    .opo-screen { 
      min-height: 100vh; 
      background: #0f1429; 
      padding-top: var(--ad-banner-offset, 0px);
      padding-bottom: 6rem;
      padding-left: 0.75rem;
      padding-right: 0.75rem;
      overflow-x: hidden; 
      width: 100%; 
    }
    .opo-resource-link { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.25rem; border-radius: 16px; border: 1px solid rgba(121,134,203,0.18); background: rgba(40,53,147,0.15); text-decoration: none; transition: all 0.2s; }
    .opo-resource-link:hover { border-color: #7986CB; background: rgba(40,53,147,0.3); }
    .opo-resource-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    @keyframes modalIn { from { opacity:0; transform:scale(0.92) translateY(12px); } to { opacity:1; transform:scale(1) translateY(0); } }
    .opo-overlay { position:fixed; inset:0; background:rgba(5,8,20,0.85); z-index:9999; display:flex; align-items:center; justify-content:center; padding:1.25rem; backdrop-filter:blur(6px); }
    .opo-modal-box { background:#1a2240; border-radius:20px; border:1px solid rgba(121,134,203,0.25); max-width:380px; width:100%; padding:2rem 1.75rem 1.5rem; animation:modalIn 0.22s ease; text-align:center; }
    .opo-modal-ic { width:58px; height:58px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 1rem; font-size:1.6rem; }
    .opo-modal-ic.info    { background:rgba(121,134,203,0.15); }
    .opo-modal-ic.warning { background:rgba(255,179,0,0.12); }
    .opo-modal-ic.success { background:rgba(74,222,128,0.12); }
    .opo-modal-ic.error   { background:rgba(248,113,113,0.12); }
    .opo-modal-ic.delete  { background:rgba(248,113,113,0.12); }
    .opo-modal-ic.exit    { background:rgba(255,179,0,0.12); }
    .opo-modal-ic.time    { background:rgba(255,179,0,0.12); }
    .opo-modal-title { font-family:'Sora',system-ui; font-size:1.1rem; font-weight:800; color:white; margin:0 0 0.5rem; }
    .opo-modal-msg { font-size:0.88rem; color:rgba(255,255,255,0.55); line-height:1.65; margin:0 0 1.5rem; }
    .opo-modal-btns { display:flex; gap:0.6rem; justify-content:center; }
    .opo-mbtn-ok  { flex:1; background:#FFB300; color:#1a1200; font-family:'Sora',system-ui; font-weight:800; border:none; border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:background 0.2s; }
    .opo-mbtn-ok:hover  { background:#FFC933; }
    .opo-mbtn-del { flex:1; background:rgba(226,75,74,0.15); color:#f87171; font-family:'Sora',system-ui; font-weight:800; border:1.5px solid rgba(226,75,74,0.4); border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:all 0.2s; }
    .opo-mbtn-del:hover { background:rgba(226,75,74,0.28); }
    .opo-mbtn-cancel { flex:1; background:rgba(255,255,255,0.05); color:rgba(255,255,255,0.45); font-family:'Sora',system-ui; font-weight:700; border:1.5px solid rgba(255,255,255,0.1); border-radius:12px; padding:0.8rem 1rem; cursor:pointer; font-size:0.9rem; transition:all 0.2s; }
    .opo-mbtn-cancel:hover { background:rgba(255,255,255,0.1); color:white; }
`;

export default globalStyles;
