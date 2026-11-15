import React from 'react';
import LegalPage from './LegalPage';

export default function Terminos({ onBack }) {
  return (
    <LegalPage title="Términos y Condiciones" updated="Abril 2026" onBack={onBack}>

      <div className="lp-highlight">
        <p>Al registrarte y utilizar El Opositor aceptas estos Términos y Condiciones en su totalidad. Si no estás de acuerdo con alguno de ellos, te pedimos que no uses el servicio.</p>
      </div>

      <div className="lp-section">
        <p className="lp-h2">1. Identificación del titular</p>
        <p className="lp-p">El servicio <strong>El Opositor</strong> es operado por su titular con domicilio en España. Contacto: <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
        <p className="lp-p"><em>Nota: Esta aplicación no está afiliada, patrocinada ni respaldada por Renfe Operadora ni por ningún organismo público.</em></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">2. Descripción del servicio</p>
        <p className="lp-p">El Opositor es una plataforma de preparación para oposiciones que ofrece:</p>
        <ul className="lp-ul">
          <li>Banco de preguntas de elaboración propia, basadas en temarios oficiales de dominio público.</li>
          <li>Simulacros de examen con cronómetro y sistema de penalización.</li>
          <li>Estadísticas de rendimiento y seguimiento del progreso.</li>
          <li>Herramientas de estudio personalizado (preguntas falladas, favoritas, por bloque).</li>
        </ul>
        <p className="lp-p">El servicio tiene carácter educativo y de preparación. <strong>El Opositor no garantiza la aprobación de ningún examen ni oposición.</strong></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">3. Registro y cuenta de usuario</p>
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
        <p className="lp-h2">4. Precio y condiciones de pago</p>
        <p className="lp-p">El acceso completo al servicio requiere un <strong>pago único de 1,99€</strong> (IVA incluido). Este pago otorga acceso de por vida al servicio, sin cuotas ni suscripciones periódicas.</p>
        <p className="lp-p">El pago se procesa a través de <strong>Revolut Merchant</strong>, plataforma de pago segura. No almacenamos datos de tarjetas bancarias.</p>
        <p className="lp-p">Los precios pueden estar sujetos al IVA aplicable según la legislación de tu país de residencia.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">5. Política de reembolso</p>
        <p className="lp-p">Dado que el acceso al contenido digital es inmediato tras el pago, y de conformidad con el Art. 103.m) del Real Decreto Legislativo 1/2007, <strong>el usuario renuncia expresamente al derecho de desistimiento</strong> en el momento en que accede al contenido digital.</p>
        <p className="lp-p">No obstante, analizaremos de forma individual cualquier solicitud de reembolso por error técnico o problema grave del servicio. Escríbenos a <a href="mailto:perezperezleocadio@gmail.com" className="lp-email">perezperezleocadio@gmail.com</a></p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">6. Propiedad intelectual</p>
        <p className="lp-p">Todos los contenidos de El Opositor (preguntas, explicaciones, diseño, código, logotipos y marca) son propiedad exclusiva del titular del servicio y están protegidos por la legislación de propiedad intelectual española y europea.</p>
        <p className="lp-p">Queda expresamente prohibido:</p>
        <ul className="lp-ul">
          <li>Copiar, reproducir o distribuir el banco de preguntas.</li>
          <li>Descompilar, hacer ingeniería inversa o modificar el código de la aplicación.</li>
          <li>Usar el contenido con fines comerciales sin autorización escrita.</li>
          <li>Crear materiales derivados basados en el contenido de la app.</li>
        </ul>
        <p className="lp-p">Las preguntas han sido elaboradas de forma original por el equipo de El Opositor a partir de temarios oficiales de dominio público. Esta aplicación no usa ni reproduce contenido protegido de terceros.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">7. Uso aceptable</p>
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
        <p className="lp-h2">8. Disponibilidad del servicio</p>
        <p className="lp-p">Nos esforzamos por mantener el servicio disponible de forma continua. Sin embargo, no garantizamos una disponibilidad del 100% y podemos interrumpir el servicio temporalmente por mantenimiento, actualizaciones o causas de fuerza mayor.</p>
        <p className="lp-p">Nos comprometemos a comunicar con antelación cualquier interrupción planificada relevante.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">9. Limitación de responsabilidad</p>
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
        <p className="lp-h2">10. Modificación de los términos</p>
        <p className="lp-p">Nos reservamos el derecho de modificar estos términos. Los cambios relevantes serán comunicados por correo electrónico con al menos 15 días de antelación. El uso continuado del servicio tras la modificación implica la aceptación de los nuevos términos.</p>
      </div>

      <div className="lp-divider" />

      <div className="lp-section">
        <p className="lp-h2">11. Legislación aplicable y jurisdicción</p>
        <p className="lp-p">Estos términos se rigen por la legislación española. Para la resolución de disputas, las partes se someten a los Juzgados y Tribunales del domicilio del usuario, según lo establecido en la normativa de protección de consumidores.</p>
      </div>

    </LegalPage>
  );
}
