import React, { useEffect, useRef, useState } from 'react';

const FRAME = 260; // tamaño del marco en pantalla (px)
const OUT = 256;   // tamaño final de la foto (px)

// Permite elegir la zona de la foto que se usará como avatar: arrastrar para mover y deslizador para ampliar.
export default function AvatarCropper({ file, busy, onCancel, onConfirm }) {
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [err, setErr] = useState('');
  const drag = useRef(null);

  useEffect(() => {
    let url;
    try {
      url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => setImg(im);
      im.onerror = () => setErr('No se pudo abrir la imagen. Prueba con otra.');
      im.src = url;
    } catch (e) {
      setErr('No se pudo abrir la imagen. Prueba con otra.');
    }
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [file]);

  // Escala base: la imagen cubre todo el marco. El zoom la amplía encima.
  const base = img ? Math.max(FRAME / img.naturalWidth, FRAME / img.naturalHeight) : 1;
  const k = base * zoom;
  const maxX = img ? Math.max(0, (img.naturalWidth * k - FRAME) / 2) : 0;
  const maxY = img ? Math.max(0, (img.naturalHeight * k - FRAME) / 2) : 0;
  const clamp = (v, m) => Math.min(m, Math.max(-m, v));
  const ox = clamp(offset.x, maxX);
  const oy = clamp(offset.y, maxY);

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, ox, oy };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    setOffset({ x: drag.current.ox + (e.clientX - drag.current.x), y: drag.current.oy + (e.clientY - drag.current.y) });
  };
  const onPointerUp = () => { drag.current = null; };

  const handleConfirm = () => {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = OUT;
    canvas.height = OUT;
    // Zona visible del marco, traducida a píxeles de la imagen original
    const side = FRAME / k;
    const sx = img.naturalWidth / 2 + (-FRAME / 2 - ox) / k;
    const sy = img.naturalHeight / 2 + (-FRAME / 2 - oy) / k;
    canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, OUT, OUT);
    canvas.toBlob(blob => {
      if (blob) onConfirm(blob);
      else setErr('No se pudo recortar la imagen. Prueba con otra.');
    }, 'image/jpeg', 0.85);
  };

  const dispW = img ? img.naturalWidth * k : 0;
  const dispH = img ? img.naturalHeight * k : 0;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(10,14,30,0.94)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem 1rem', gap: '1rem' }}>
      <div style={{ color: 'white', fontFamily: "'Sora', system-ui", fontWeight: 800, fontSize: '1.1rem' }}>Recorta tu foto</div>
      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', textAlign: 'center' }}>Arrastra la imagen para colocarla y usa el deslizador para ampliarla.</div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ position: 'relative', width: FRAME, height: FRAME, flexShrink: 0, borderRadius: '50%', overflow: 'hidden', background: '#0f1429', border: '2px solid rgba(255,179,0,0.6)', touchAction: 'none', cursor: 'grab', userSelect: 'none' }}
      >
        {img ? (
          <img
            src={img.src}
            alt=""
            draggable={false}
            style={{ position: 'absolute', width: dispW, height: dispH, left: FRAME / 2 + ox - dispW / 2, top: FRAME / 2 + oy - dispH / 2, maxWidth: 'none', pointerEvents: 'none' }}
          />
        ) : (
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>{err || 'Cargando…'}</div>
        )}
      </div>

      <input
        type="range"
        min="1"
        max="3"
        step="0.01"
        value={zoom}
        onChange={e => setZoom(parseFloat(e.target.value))}
        aria-label="Zoom"
        style={{ width: 'min(260px, 80vw)', accentColor: '#FFB300' }}
      />

      {err && img === null && <div style={{ color: '#f87171', fontSize: '0.8rem' }}>{err}</div>}

      <div style={{ display: 'flex', gap: '0.75rem', width: 'min(260px, 80vw)' }}>
        <button type="button" onClick={onCancel} disabled={busy}
          style={{ flex: 1, padding: '0.8rem', borderRadius: '12px', background: 'none', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
          Cancelar
        </button>
        <button type="button" onClick={handleConfirm} disabled={busy || !img}
          style={{ flex: 1, padding: '0.8rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #FFB300, #FFC933)', color: '#0f1429', cursor: busy ? 'wait' : 'pointer', fontWeight: 800, fontSize: '0.9rem', opacity: !img ? 0.5 : 1 }}>
          {busy ? 'Guardando…' : 'Guardar foto'}
        </button>
      </div>
    </div>
  );
}
