import React, { useState } from 'react';
import LegalPage from './LegalPage';
import { Mail, ChevronDown, ChevronUp } from 'lucide-react';

import { faqs } from './faqs';
import FaqItem from './components/FaqItem';

export default function Soporte({ onBack }) {
  return (
    <LegalPage title="Soporte y Ayuda" updated="Noviembre 2026" onBack={onBack}>

      {/* CONTACTO DIRECTO */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(0, 1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
        <a href="mailto:perezperezleocadio@gmail.com"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(40,53,147,0.3)', border: '1px solid rgba(121,134,203,0.2)', borderRadius: '14px', padding: '1rem 1.25rem', textDecoration: 'none', transition: 'all 0.2s' }}>
          <div style={{ width: '40px', height: '40px', background: 'rgba(255,179,0,0.12)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Mail size={20} color="#FFB300" />
          </div>
          <div>
            <div style={{ fontFamily: "'Sora', system-ui", fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>Correo electrónico</div>
            <div style={{ color: '#FFB300', fontSize: '0.82rem', fontWeight: 700 }}>perezperezleocadio@gmail.com</div>
          </div>
        </a>
      </div>

      <div className="lp-highlight" style={{ marginBottom: '2rem' }}>
        <p>Respondemos todos los mensajes en un plazo máximo de <strong style={{ color: 'rgba(255,255,255,0.9)' }}>48 horas</strong> en días laborables. Si tienes un problema con la app, escríbenos con tu correo y el dispositivo que usas.</p>
      </div>

      {/* FAQ */}
      <div className="lp-section">
        <p className="lp-h2">Preguntas frecuentes</p>
        <div>
          {faqs.map((f, i) => (
            <FaqItem key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>

      <div className="lp-divider" />

      {/* PROBLEMAS TÉCNICOS */}
      <div className="lp-section">
        <p className="lp-h2">Problemas técnicos habituales</p>
        <p className="lp-p"><strong style={{ color: 'rgba(255,255,255,0.85)' }}>La app no carga o se queda en blanco</strong></p>
        <ul className="lp-ul">
          <li>Prueba a recargar la página (F5 o desliza hacia abajo en móvil).</li>
          <li>Limpia la caché del navegador o de la app.</li>
          <li>Comprueba tu conexión a internet.</li>
          <li>Prueba con otro navegador (Chrome o Safari recomendados).</li>
        </ul>
        <p className="lp-p"><strong style={{ color: 'rgba(255,255,255,0.85)' }}>No recibo el correo de verificación o recuperación</strong></p>
        <ul className="lp-ul">
          <li>Revisa la carpeta de spam o correo no deseado.</li>
          <li>Asegúrate de haber introducido correctamente tu dirección de correo.</li>
          <li>Espera unos minutos y solicita el reenvío.</li>
          <li>Si sigue sin llegar, escríbenos con tu correo y te ayudamos.</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">¿No encuentras lo que buscas?</p>
        <p className="lp-p">Escríbenos directamente y te ayudamos personalmente. Incluye en tu mensaje:</p>
        <ul className="lp-ul">
          <li>El correo con el que estás registrado.</li>
          <li>Una descripción del problema o pregunta.</li>
          <li>Si es posible, una captura de pantalla del error.</li>
        </ul>
        <p className="lp-p">📧 <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

    </LegalPage>
  );
}
