import React, { useState } from 'react';
import LegalPage from './LegalPage';
import { Mail, ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  {
    q: '¿Cómo accedo al contenido Premium después de suscribirme?',
    a: 'En cuanto el pago se confirma a través de la App Store o Google Play, tu cuenta queda activada automáticamente. Cierra sesión y vuelve a entrar si no ves el cambio reflejado al momento.',
  },
  {
    q: '¿Cómo cancelo mi suscripción?',
    a: 'La suscripción se gestiona íntegramente a través de la tienda donde la activaste. En iOS ve a Ajustes > Tu nombre > Suscripciones. En Android ve a Google Play > Perfil > Pagos y suscripciones. Cancela al menos 24 horas antes de la fecha de renovación para evitar el siguiente cargo.',
  },
  {
    q: '¿La suscripción se renueva automáticamente?',
    a: 'Sí. La suscripción anual de 14,99€ se renueva automáticamente cada año a través de Apple o Google, salvo que la canceles antes. Recibirás un aviso de renovación con antelación.',
  },
  {
    q: '¿Puedo usar la app en varios dispositivos?',
    a: 'Sí. Tu cuenta y todo tu progreso están guardados en la nube. Puedes acceder desde el móvil, tablet u ordenador con el mismo correo y contraseña.',
  },
  {
    q: 'He olvidado mi contraseña, ¿qué hago?',
    a: 'En la pantalla de inicio de sesión pulsa "¿Olvidaste la contraseña?" y te enviaremos un enlace de recuperación a tu correo. Revisa también la carpeta de spam.',
  },
  {
    q: '¿El contenido es oficial?',
    a: 'Las preguntas son de elaboración propia, basadas en los temarios oficiales de dominio público de cada convocatoria. Esta app no está afiliada ni respaldada por Renfe, ADIF ni ningún organismo público.',
  },
  {
    q: '¿Cuándo se actualizan las preguntas?',
    a: 'Actualizamos el banco de preguntas cuando se publican cambios en los temarios oficiales de las convocatorias activas. Las actualizaciones son gratuitas para todos los usuarios con acceso Premium activo.',
  },
  {
    q: '¿Puedo pedir un reembolso?',
    a: 'Los reembolsos se gestionan a través de Apple App Store o Google Play Store, conforme a sus respectivas políticas. Para casos excepcionales por error técnico o problema grave del servicio, escríbenos a perezperezleocadio@gmail.com y lo analizamos individualmente.',
  },
  {
    q: '¿Cómo funciona el simulacro oficial?',
    a: '60 preguntas aleatorias del banco completo, 90 minutos de tiempo, y penalización de -0,33 puntos por respuesta incorrecta (igual que en el examen real). Las respuestas en blanco no penalizan.',
  },
  {
    q: '¿Qué son las preguntas "Falladas"?',
    a: 'Cada vez que respondes incorrectamente a una pregunta, el sistema la añade a tu banco de "Falladas". Puedes hacer un test exclusivo con ellas para reforzar tus puntos débiles.',
  },
  {
    q: '¿Qué son las preguntas "Favoritas"?',
    a: 'Puedes marcar cualquier pregunta con la estrella ⭐ durante un test. Esto las guarda en "Favoritas" para poder repasarlas cuando quieras, ideal para las dudosas o las que te resulten complicadas.',
  },
  {
    q: '¿Cómo elimino mi cuenta y mis datos?',
    a: 'Puedes eliminar tu cuenta directamente desde la sección Ajustes / Perfil dentro de la app. También puedes solicitarlo escribiéndonos a perezperezleocadio@gmail.com. Todos tus datos serán borrados de forma irreversible en un máximo de 30 días.',
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgba(121,134,203,0.12)' }}>
      <button
        onClick={() => setOpen(!open)}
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

export default function Soporte({ onBack }) {
  return (
    <LegalPage title="Soporte y Ayuda" updated="Abril 2026" onBack={onBack}>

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
        <p>Respondemos todos los mensajes en un plazo máximo de <strong style={{ color: 'rgba(255,255,255,0.9)' }}>48 horas</strong> en días laborables. Para incidencias con el pago, incluye el correo con el que realizaste la compra y el comprobante de la App Store o Google Play.</p>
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
        <p className="lp-p"><strong style={{ color: 'rgba(255,255,255,0.85)' }}>He pagado pero no tengo acceso Premium</strong></p>
        <ul className="lp-ul">
          <li>Cierra sesión completamente y vuelve a entrar.</li>
          <li>Comprueba que el pago figura como completado en tu cuenta de App Store o Google Play.</li>
          <li>Si el problema persiste, escríbenos a perezperezleocadio@gmail.com con el comprobante de compra.</li>
        </ul>
        <p className="lp-p"><strong style={{ color: 'rgba(255,255,255,0.85)' }}>Quiero cancelar la renovación automática</strong></p>
        <ul className="lp-ul">
          <li>La cancelación se gestiona desde la tienda donde te suscribiste, no desde la app.</li>
          <li>En iOS: Ajustes &gt; Tu nombre &gt; Suscripciones.</li>
          <li>En Android: Google Play &gt; Perfil &gt; Pagos y suscripciones.</li>
          <li>Cancela con al menos 24 horas de antelación a la fecha de renovación.</li>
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
