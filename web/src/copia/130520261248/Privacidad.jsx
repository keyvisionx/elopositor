import React from 'react';
import LegalPage from './LegalPage';

export default function Privacidad({ onBack }) {
  return (
    <LegalPage title="Política de Privacidad" updated="Abril 2026" onBack={onBack}>

      <div className="lp-highlight">
        <p>En El Opositor nos tomamos muy en serio la privacidad de nuestros usuarios. Este documento explica qué datos recogemos, por qué y cómo los protegemos, en cumplimiento del <strong>Reglamento General de Protección de Datos (RGPD de la UE)</strong> y la Ley Orgánica 3/2018 (LOPDGDD) de España.</p>
      </div>

      <div className="lp-section">
        <p className="lp-h2">1. Responsable del tratamiento</p>
        <p className="lp-p">El responsable del tratamiento de los datos personales recogidos es <strong>Leocadio Pérez Pérez</strong>, con DNI 47328721B, persona física titular del servicio.</p>
        <p className="lp-p">Para cualquier consulta relacionada con privacidad: <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">2. Datos que recogemos</p>
        <p className="lp-p">Recogemos únicamente los datos necesarios para prestarte el servicio:</p>
        <ul className="lp-ul">
          <li><strong>Dirección de correo electrónico</strong> — para crear y gestionar tu cuenta.</li>
          <li><strong>Contraseña cifrada</strong> — almacenada de forma segura por Firebase Authentication. Nunca tenemos acceso a tu contraseña en texto plano.</li>
          <li><strong>Historial de tests</strong> — resultados, puntuaciones, tiempo empleado y estadísticas de rendimiento.</li>
          <li><strong>Datos de uso anónimos</strong> — a través de Firebase Analytics, para mejorar la aplicación.</li>
        </ul>
        <p className="lp-p"><strong>Importante sobre los pagos:</strong> No recogemos datos de localización ni datos bancarios directos. La gestión de suscripciones y el procesamiento de pagos se realiza íntegramente a través de los sistemas seguros de Apple App Store y Google Play Store. Nosotros únicamente recibimos un token anónimo que confirma el estado de tu suscripción.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">3. Base legal del tratamiento</p>
        <ul className="lp-ul">
          <li><strong>Ejecución de un contrato</strong> (Art. 6.1.b RGPD) — para prestarte el servicio de simulador de tests.</li>
          <li><strong>Interés legítimo</strong> (Art. 6.1.f RGPD) — para el análisis de uso anónimo y mejora del servicio.</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">4. Dónde se almacenan tus datos y transferencias internacionales</p>
        <p className="lp-p">Los datos se almacenan en <strong>Google Firebase</strong>, cuyos servidores operan bajo estrictos estándares de seguridad. Las posibles transferencias internacionales de datos a Google se amparan en las garantías previstas en el RGPD (cláusulas contractuales tipo y decisiones de adecuación aplicables).</p>
        <p className="lp-p">Puedes consultar la política de privacidad de Firebase en: <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer" className="lp-email">firebase.google.com/support/privacy</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">5. Eliminación de la cuenta y conservación de datos</p>
        <p className="lp-p">Conservamos tus datos mientras tengas una cuenta activa. Puedes eliminar tu cuenta de forma permanente y autónoma directamente desde la sección <strong>Ajustes / Perfil</strong> dentro de la aplicación. Al hacerlo, o al solicitarlo vía email, todos tus datos personales e historial de tests serán borrados de nuestros servidores de forma irreversible en un plazo máximo de <strong>30 días</strong>.</p>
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
          <li><strong>Oposición y limitación</strong> — oponerte a ciertos tratamientos o limitarlos.</li>
        </ul>
        <p className="lp-p">Para ejercer cualquiera de estos derechos, escríbenos a <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a>.</p>
        <p className="lp-p">Tienes asimismo el derecho a presentar una reclamación ante la <strong>Agencia Española de Protección de Datos</strong> (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="lp-email">aepd.es</a>).</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">7. Publicidad y tecnologías de rastreo</p>
        <p className="lp-p">La versión gratuita de la aplicación utiliza <strong>Google AdMob</strong> para mostrar publicidad. Google puede recopilar ciertos datos, como el identificador de publicidad de tu dispositivo (IDFA en iOS, GAID en Android), para personalizar los anuncios que se te muestran.</p>
        <ul className="lp-ul">
          <li>Puedes gestionar tus preferencias de privacidad y limitar el rastreo de anuncios desde los ajustes de privacidad de tu dispositivo móvil.</li>
          <li>Para más información sobre cómo Google utiliza los datos, consulta la <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="lp-email">Política de Privacidad de Google Partners</a>.</li>
        </ul>
        <p className="lp-p">La versión Premium no muestra publicidad ni utiliza tecnologías de rastreo para fines publicitarios.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">8. Menores de edad</p>
        <p className="lp-p">El servicio está dirigido a mayores de 18 años. No recogemos conscientemente datos de menores de edad. Si detectamos que un usuario es menor de esta edad, procederemos a eliminar su cuenta de forma inmediata.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">9. Cambios en esta política</p>
        <p className="lp-p">Podemos actualizar esta política periódicamente. En caso de cambios relevantes, te lo comunicaremos por correo electrónico o mediante un aviso en la aplicación.</p>
      </div>

    </LegalPage>
  );
}
