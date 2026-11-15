import React from 'react';
import LegalPage from './LegalPage';

export default function Privacidad({ onBack }) {
  return (
    <LegalPage title="Política de Privacidad" updated="Abril 2026" onBack={onBack}>

      <div className="lp-highlight">
        <p>En El Opositor nos tomamos muy en serio la privacidad de nuestros usuarios. Este documento explica qué datos recogemos, por qué y cómo los protegemos, en cumplimiento del <strong>Reglamento General de Protección de Datos (RGPD)</strong> y la Ley Orgánica 3/2018 (LOPDGDD).</p>
      </div>

      <div className="lp-section">
        <p className="lp-h2">1. Responsable del tratamiento</p>
        <p className="lp-p">El responsable del tratamiento de los datos personales recogidos a través de esta aplicación es el titular de <strong>El Opositor</strong>, con domicilio en España. Para cualquier consulta relacionada con privacidad puedes contactar en: <a href="mailto:privacidad@TU-DOMINIO" className="lp-email">privacidad@TU-DOMINIO</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">2. Datos que recogemos</p>
        <p className="lp-p">Recogemos únicamente los datos necesarios para prestarte el servicio:</p>
        <ul className="lp-ul">
          <li><strong>Dirección de correo electrónico</strong> — para crear y gestionar tu cuenta.</li>
          <li><strong>Contraseña cifrada</strong> — almacenada de forma segura por Firebase Authentication. Nunca tenemos acceso a tu contraseña en texto plano.</li>
          <li><strong>Historial de tests</strong> — resultados, puntuaciones, tiempo empleado y estadísticas de rendimiento.</li>
          <li><strong>Preguntas falladas y favoritas</strong> — para personalizar tu experiencia de estudio.</li>
          <li><strong>Estado de suscripción</strong> — si has realizado el pago único de acceso.</li>
          <li><strong>Datos de uso anónimos</strong> — a través de Firebase Analytics, para mejorar la aplicación.</li>
        </ul>
        <p className="lp-p"><strong>No recogemos</strong> datos de localización, datos bancarios directos, ni ningún otro dato sensible. Los pagos son procesados íntegramente por Revolut Merchant, que tiene su propia política de privacidad.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">3. Base legal del tratamiento</p>
        <ul className="lp-ul">
          <li><strong>Ejecución de un contrato</strong> (Art. 6.1.b RGPD) — para prestarte el servicio de simulador de tests.</li>
          <li><strong>Consentimiento</strong> (Art. 6.1.a RGPD) — para el envío de comunicaciones opcionales.</li>
          <li><strong>Interés legítimo</strong> (Art. 6.1.f RGPD) — para el análisis de uso anónimo y mejora del servicio.</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">4. Dónde se almacenan tus datos</p>
        <p className="lp-p">Los datos se almacenan en <strong>Google Firebase</strong> (Firestore y Authentication), cuyos servidores se encuentran en la Unión Europea. Google Firebase cumple con el RGPD y dispone de las garantías adecuadas de transferencia internacional de datos.</p>
        <p className="lp-p">Puedes consultar la política de privacidad de Firebase en: <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer" className="lp-email">firebase.google.com/support/privacy</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">5. Conservación de los datos</p>
        <p className="lp-p">Conservamos tus datos mientras tengas una cuenta activa en El Opositor. Si solicitas la eliminación de tu cuenta, tus datos serán eliminados en un plazo máximo de <strong>30 días</strong>.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">6. Tus derechos</p>
        <p className="lp-p">Como usuario tienes derecho a:</p>
        <ul className="lp-ul">
          <li><strong>Acceso</strong> — saber qué datos tenemos sobre ti.</li>
          <li><strong>Rectificación</strong> — corregir datos inexactos.</li>
          <li><strong>Supresión</strong> — solicitar la eliminación de tus datos ("derecho al olvido").</li>
          <li><strong>Portabilidad</strong> — recibir tus datos en formato estructurado.</li>
          <li><strong>Oposición y limitación</strong> — oponerte a ciertos tratamientos.</li>
        </ul>
        <p className="lp-p">Para ejercer cualquiera de estos derechos, escríbenos a <a href="mailto:privacidad@TU-DOMINIO" className="lp-email">privacidad@TU-DOMINIO</a>. También puedes reclamar ante la <strong>Agencia Española de Protección de Datos</strong> (aepd.es).</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">7. Cookies y tecnologías similares</p>
        <p className="lp-p">Esta aplicación web utiliza almacenamiento local del navegador (localStorage) únicamente para mantener tu sesión activa. No utilizamos cookies de seguimiento ni publicidad.</p>
        <p className="lp-p">Firebase Analytics puede utilizar identificadores de instancia para el análisis de uso. Puedes desactivar esto contactando con nosotros.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">8. Menores de edad</p>
        <p className="lp-p">El servicio está dirigido a mayores de 18 años. No recogemos conscientemente datos de menores de edad. Si detectamos que un usuario es menor, procederemos a eliminar su cuenta.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">9. Cambios en esta política</p>
        <p className="lp-p">Podemos actualizar esta política periódicamente. En caso de cambios relevantes, te lo comunicaremos por correo electrónico o mediante un aviso en la aplicación.</p>
      </div>

    </LegalPage>
  );
}
