import React, { useState } from 'react';
import { CreditCard, Check, ShieldCheck, Train, Loader2 } from 'lucide-react';

export default function Paywall({ user, onSimulatePayment }) {
  const [isProcessing, setIsProcessing] = useState(false);

  // Esta función es temporal para poder probar la app sin tener el backend de Revolut aún
  const handleTestPayment = () => {
    setIsProcessing(true);
    // Simulamos que tarda 2 segundos en procesar el pago
    setTimeout(() => {
      setIsProcessing(false);
      onSimulatePayment(); // Llamamos a la función que nos pasa App.jsx para activar el Premium
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-lg w-full rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Cabecera del Paywall */}
        <div className="bg-gradient-to-br from-[#50287D] to-[#7b3ebf] p-8 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
          
          <Train className="w-16 h-16 mx-auto mb-4 opacity-90 relative z-10" />
          <h1 className="text-3xl font-black mb-2 relative z-10">Desbloquea tu Plaza</h1>
          <p className="text-purple-100 text-sm font-medium relative z-10">
            Acceso ilimitado al simulador oficial OPE Renfe
          </p>
        </div>

        {/* Contenido principal */}
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="text-5xl font-black text-slate-800 mb-2">
              1,99<span className="text-2xl text-slate-400">€</span>
            </div>
            <span className="bg-purple-100 text-[#50287D] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Pago único • Acceso de por vida
            </span>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1 rounded-full shrink-0 mt-0.5">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-slate-600 text-sm">Más de 440 preguntas oficiales estructuradas por bloques.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1 rounded-full shrink-0 mt-0.5">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-slate-600 text-sm">Simulacros de examen real con cronómetro y penalización.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1 rounded-full shrink-0 mt-0.5">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-slate-600 text-sm">Estadísticas avanzadas para detectar tus puntos débiles.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-1 rounded-full shrink-0 mt-0.5">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-slate-600 text-sm">Actualizaciones gratuitas del temario hasta la fecha del examen.</p>
            </div>
          </div>

          {/* Botón de Pago Principal */}
          <button 
            onClick={handleTestPayment}
            disabled={isProcessing}
            className="w-full bg-[#1A1A1A] hover:bg-black text-white font-bold py-4 rounded-xl transition-all shadow-lg flex justify-center items-center gap-2 mb-4 group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <><Loader2 className="w-6 h-6 animate-spin" /> Procesando pago...</>
            ) : (
              <>
                <CreditCard className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Pagar de forma segura
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-400 mt-6 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Pago 100% seguro procesado por Revolut Merchant
          </p>
        </div>
      </div>
    </div>
  );
}