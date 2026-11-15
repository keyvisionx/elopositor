import React from 'react';
import LegalPage from './LegalPage';

export default function Terminos({ onBack }) {
  return (
    <LegalPage title="Términos y Condiciones" updated="Abril 2026" onBack={onBack}>

      <div className="lp-highlight">
        <p>Al registrarte y utilizar El Opositor aceptas estos Términos y Condiciones en su totalidad. Si no estás de acuerdo con alguno de ellos, te pedimos que no uses el servicio.</p>
      </div>

      <div className="lp-section">
        <p className="lp-h2">1. Información legal y titularidad</p>
        <p className="lp-p">La aplicación <strong>El Opositor</strong> es operada y es propiedad exclusiva de <strong>Leocadio Pérez Pérez</strong>, con DNI 47328721B, persona física titular del servicio.</p>
        <p className="lp-p">Contacto legal: <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">2. Aviso legal y descargo de responsabilidad</p>
        <p className="lp-p"><strong>El Opositor es una herramienta de estudio independiente.</strong> No tiene ninguna vinculación, afiliación, patrocinio ni autorización oficial de Renfe Operadora, ADIF, el Ministerio de Transportes, Movilidad y Agenda Urbana, ni de ninguna otra entidad gubernamental o de administración pública en España.</p>
        <p className="lp-p">Los tests y contenidos incluidos se han elaborado utilizando exclusivamente temarios y documentos de acceso público. El objetivo de esta aplicación es meramente educativo y de apoyo al estudio. Leocadio Pérez Pérez declina cualquier responsabilidad por el uso que se haga de la información aquí contenida o por los resultados obtenidos en las pruebas oficiales.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">3. Descripción del servicio</p>
        <p className="lp-p">El Opositor es una plataforma de preparación para oposiciones con dos modalidades de acceso:</p>
        <ul className="lp-ul">
          <li><strong>Acceso Gratuito:</strong> Incluye una selección limitada de preguntas y la exhibición de publicidad de terceros.</li>
          <li><strong>Acceso Premium:</strong> Mediante suscripción anual, se desbloquea el banco completo de preguntas y se eliminan los anuncios.</li>
        </ul>
        <p className="lp-p">El servicio incluye banco de preguntas de elaboración propia, simulacros con cronómetro y penalización, estadísticas de rendimiento y herramientas de estudio personalizado. <strong>El Opositor no garantiza la aprobación de ningún examen ni oposición.</strong></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">4. Registro y cuenta de usuario</p>
        <p className="lp-p">Para acceder al servicio debes crear una cuenta con un correo electrónico válido y una contraseña. Eres responsable de:</p>
        <ul className="lp-ul">
          <li>Mantener la confidencialidad de tus credenciales de acceso.</li>
          <li>Toda la actividad que se realice desde tu cuenta.</li>
          <li>Notificarnos de inmediato si detectas un acceso no autorizado.</li>
        </ul>
        <p className="lp-p">Debes ser mayor de 18 años para registrarte. No está permitido crear cuentas falsas ni compartir cuentas entre varios usuarios.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">5. Precio y condiciones de pago</p>
        <p className="lp-p">El acceso Premium se ofrece mediante una <strong>suscripción anual de 14,99€</strong> (o el precio equivalente en la moneda local de tu tienda de aplicaciones).</p>
        <ul className="lp-ul">
          <li><strong>Renovación automática:</strong> La suscripción se renovará automáticamente cada año por el mismo importe, salvo que el usuario desactive la renovación automática en los ajustes de su cuenta de Apple o Google al menos 24 horas antes del final del periodo de facturación actual.</li>
          <li><strong>Gestión de la suscripción:</strong> La cancelación debe realizarse íntegramente a través de la plataforma de compra (Apple App Store o Google Play Store). Leocadio Pérez Pérez no tiene acceso directo a tus datos de pago ni capacidad para gestionar cancelaciones manualmente.</li>
        </ul>
        <p className="lp-p">Los precios pueden estar sujetos al IVA aplicable según la legislación de tu país de residencia.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">6. Política de reembolso y derecho de desistimiento</p>
        <p className="lp-p">Conforme al Artículo 103.m) del Real Decreto Legislativo 1/2007 (Ley General para la Defensa de los Consumidores y Usuarios), al tratarse de un suministro de contenido digital que no se presta en soporte material, <strong>el usuario consiente expresamente que, al acceder al contenido Premium, pierde su derecho de desistimiento</strong>, dado que la ejecución del servicio comienza de forma inmediata tras el pago.</p>
        <p className="lp-p">No obstante, analizaremos de forma individual cualquier solicitud de reembolso por error técnico o problema grave del servicio. Escríbenos a <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">7. Propiedad intelectual</p>
        <p className="lp-p">Todo el software, código, diseño, interfaz, preguntas, explicaciones, logotipos y marca de El Opositor son propiedad exclusiva de Leocadio Pérez Pérez, protegidos por la legislación española de propiedad intelectual y la normativa internacional aplicable.</p>
        <p className="lp-p">Queda expresamente prohibido:</p>
        <ul className="lp-ul">
          <li>Copiar, reproducir o distribuir el banco de preguntas.</li>
          <li>Descompilar, hacer ingeniería inversa o modificar el código de la aplicación.</li>
          <li>Usar el contenido con fines comerciales sin autorización escrita.</li>
          <li>Crear materiales derivados basados en el contenido de la app.</li>
        </ul>
        <p className="lp-p">Las preguntas han sido elaboradas de forma original a partir de temarios oficiales de dominio público. Esta aplicación no usa ni reproduce contenido protegido de terceros.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">8. Publicidad de terceros (versión gratuita)</p>
        <p className="lp-p">En la versión gratuita, la aplicación muestra anuncios gestionados por <strong>Google AdMob</strong>. Google puede recopilar ciertos datos, como el identificador de publicidad de tu dispositivo (IDFA en iOS, GAID en Android), para personalizar los anuncios mostrados.</p>
        <ul className="lp-ul">
          <li>Puedes gestionar tus preferencias y limitar el rastreo de anuncios desde los ajustes de privacidad de tu dispositivo.</li>
          <li>Para más información, consulta la <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="lp-email">Política de Privacidad de Google Partners</a>.</li>
        </ul>
        <p className="lp-p">Leocadio Pérez Pérez no es responsable del contenido de los anuncios de terceros ni de los productos o servicios que publiciten.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">9. Uso aceptable</p>
        <p className="lp-p">El usuario se compromete a usar el servicio únicamente para fines personales y educativos. Está prohibido:</p>
        <ul className="lp-ul">
          <li>Usar bots, scrapers o herramientas automatizadas para extraer contenido.</li>
          <li>Intentar vulnerar la seguridad del sistema.</li>
          <li>Compartir credenciales de acceso con terceros.</li>
          <li>Usar el servicio para actividades ilegales o que infrinjan derechos de terceros.</li>
        </ul>
        <p className="lp-p">El incumplimiento de estas normas puede resultar en la suspensión inmediata de la cuenta sin derecho a reembolso.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">10. Disponibilidad del servicio</p>
        <p className="lp-p">Nos esforzamos por mantener el servicio disponible de forma continua. Sin embargo, no garantizamos una disponibilidad del 100% y podemos interrumpir el servicio temporalmente por mantenimiento, actualizaciones o causas de fuerza mayor. Nos comprometemos a comunicar con antelación cualquier interrupción planificada relevante.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">11. Limitación de responsabilidad</p>
        <p className="lp-p">El Opositor no se hace responsable de:</p>
        <ul className="lp-ul">
          <li>El resultado de ningún proceso selectivo u oposición.</li>
          <li>Inexactitudes en el contenido derivadas de cambios en los temarios oficiales.</li>
          <li>Daños derivados del uso inadecuado del servicio.</li>
          <li>Interrupciones del servicio por causas ajenas a nuestra voluntad.</li>
        </ul>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">12. Modificación de los términos</p>
        <p className="lp-p">Nos reservamos el derecho de modificar estos términos. Los cambios relevantes serán comunicados por correo electrónico con al menos 15 días de antelación. El uso continuado del servicio tras la modificación implica la aceptación de los nuevos términos.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">13. Legislación aplicable y jurisdicción</p>
        <p className="lp-p">Estos términos se rigen por la legislación española. Los consumidores conservarán la protección de las disposiciones imperativas de la ley española y podrán ejercer sus derechos ante los tribunales de su domicilio.</p>
      </div>

    </LegalPage>
  );
}
