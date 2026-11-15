import React from 'react';
import LegalPage from './LegalPage';

export default function AvisoLegal({ onBack }) {
  return (
    <LegalPage title="Aviso Legal" updated="Abril 2026" onBack={onBack}>

      <div className="lp-highlight">
        <p>En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se facilita la siguiente información:</p>
      </div>

      <div className="lp-section">
        <p className="lp-h2">1. Datos identificativos del titular</p>
        <p className="lp-p"><strong>Nombre del servicio:</strong> El Opositor</p>
        <p className="lp-p"><strong>Titular:</strong> Leocadio Pérez Pérez</p>
        <p className="lp-p"><strong>NIF:</strong> 47328721B</p>
        <p className="lp-p"><strong>País de establecimiento:</strong> España</p>
        <p className="lp-p"><strong>Correo de contacto:</strong> <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">2. Objeto y naturaleza del servicio</p>
        <p className="lp-p">El Opositor es una plataforma educativa en línea orientada a la preparación de oposiciones en España. Ofrece simuladores de test, banco de preguntas, estadísticas de rendimiento y recursos de estudio, accesibles mediante registro de usuario y pago único.</p>
        <p className="lp-p">El servicio tiene carácter exclusivamente educativo e informativo. <strong>No constituye asesoría jurídica, académica oficial ni garantía alguna de éxito en ningún proceso selectivo.</strong></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">3. Propiedad intelectual e industrial</p>
        <p className="lp-p">La totalidad de los contenidos de El Opositor —incluyendo, sin limitación, textos, preguntas, explicaciones, diseño gráfico, logotipos, iconos, imágenes, código fuente y arquitectura de la aplicación— son propiedad exclusiva del titular del servicio o de sus legítimos licenciantes, y están protegidos por las leyes españolas e internacionales de propiedad intelectual e industrial.</p>
        <p className="lp-p">La reproducción total o parcial, distribución, comunicación pública, transformación o cualquier otro acto de explotación no autorizado expresamente está terminantemente prohibida y puede dar lugar a las acciones legales oportunas.</p>
        <p className="lp-p">El nombre comercial <strong>"El Opositor"</strong> y el logotipo asociado son signos distintivos del titular. Su uso no autorizado constituye una infracción de los derechos de propiedad industrial.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">4. Contenidos y exactitud de la información</p>
        <p className="lp-p">El titular se esfuerza por mantener los contenidos actualizados y correctos. Sin embargo, el temario oficial de las oposiciones puede cambiar y El Opositor no garantiza que los contenidos reflejen en todo momento la normativa vigente más actualizada.</p>
        <p className="lp-p">Se recomienda contrastar siempre la información con las fuentes oficiales (BOE, organismos convocantes) y con la documentación oficial de cada convocatoria.</p>
        <p className="lp-p">Las preguntas del banco han sido elaboradas de forma original basándose en temarios de dominio público. Esta aplicación <strong>no está afiliada ni respaldada por Renfe Operadora, la Administración General del Estado ni ningún otro organismo público.</strong></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">5. Responsabilidad por el uso del servicio</p>
        <p className="lp-p">El usuario es el único responsable del uso que haga del servicio. El titular no será responsable, en ningún caso, de:</p>
        <ul className="lp-ul">
          <li>El resultado de ningún examen, proceso selectivo u oposición.</li>
          <li>Daños directos o indirectos derivados del uso o la imposibilidad de uso del servicio.</li>
          <li>Errores u omisiones en los contenidos, siempre que se actúe con la diligencia debida para su corrección.</li>
          <li>Problemas técnicos de terceros (conectividad, dispositivos del usuario, etc.).</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">6. Política de enlaces externos</p>
        <p className="lp-p">El Opositor puede incluir enlaces a sitios web de terceros (como portales de empleo, documentos oficiales o recursos formativos). Estos enlaces se proporcionan únicamente a título informativo.</p>
        <p className="lp-p">El titular no controla ni es responsable del contenido, la disponibilidad ni las políticas de privacidad de los sitios enlazados.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">7. Resolución de litigios en línea</p>
        <p className="lp-p">Conforme al Reglamento (UE) 524/2013, los usuarios residentes en la Unión Europea pueden acceder a la plataforma de resolución de litigios en línea de la Comisión Europea: <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="lp-email">ec.europa.eu/consumers/odr</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">8. Legislación aplicable</p>
        <p className="lp-p">El presente Aviso Legal se rige íntegramente por la legislación española, en particular por:</p>
        <ul className="lp-ul">
          <li>Ley 34/2002, de Servicios de la Sociedad de la Información (LSSI-CE).</li>
          <li>Real Decreto Legislativo 1/2007, Ley General para la Defensa de los Consumidores y Usuarios.</li>
          <li>Reglamento (UE) 2016/679, de Protección de Datos (RGPD).</li>
          <li>Ley Orgánica 3/2018 de Protección de Datos Personales (LOPDGDD).</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">9. Contacto</p>
        <p className="lp-p">Para cualquier consulta legal o reclamación:</p>
        <p className="lp-p">📧 <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
        <p className="lp-p">Nos comprometemos a responder en un plazo máximo de <strong>5 días hábiles</strong>.</p>
      </div>

    </LegalPage>
  );
}
