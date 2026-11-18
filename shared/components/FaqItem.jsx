import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Pregunta desplegable reutilizable (Home, Soporte).
export default function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgba(121,134,203,0.12)' }}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '1rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: '1rem' }}
      >
        <span style={{ color: 'white', fontFamily: "'Nunito', system-ui", fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.4 }}>{q}</span>
        {open
          ? <ChevronUp size={16} color="#7986CB" style={{ flexShrink: 0 }} />
          : <ChevronDown size={16} color="rgba(121,134,203,0.5)" style={{ flexShrink: 0 }} />
        }
      </button>
      {open && (
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', lineHeight: 1.7, margin: '0 0 1rem', paddingRight: '1.5rem' }}>
          {a}
        </p>
      )}
    </div>
  );
}
