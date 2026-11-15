import React, { useState, useEffect } from 'react';
import { AlertCircle, Info, X, Check } from 'lucide-react';

// ============================================================================
// FUNCIONES HELPER GLOBALES (Para llamarlas desde cualquier archivo)
// ============================================================================

export const opoAlert = (message, title = 'Aviso') => {
  window.dispatchEvent(new CustomEvent('opo-modal', {
    detail: { type: 'alert', message, title }
  }));
};

export const opoConfirm = (message, title = 'Confirmar acción', isDanger = false) => {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent('opo-modal', {
      detail: { type: 'confirm', message, title, isDanger, resolve }
    }));
  });
};

// ============================================================================
// COMPONENTE VISUAL
// ============================================================================

export default function OpoModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalData, setModalData] = useState(null);

  useEffect(() => {
    const handleModalEvent = (e) => {
      setModalData(e.detail);
      setIsOpen(true);
    };

    window.addEventListener('opo-modal', handleModalEvent);
    return () => window.removeEventListener('opo-modal', handleModalEvent);
  }, []);

  if (!isOpen || !modalData) return null;

  const handleClose = () => {
    setIsOpen(false);
    if (modalData.type === 'confirm' && modalData.resolve) {
      modalData.resolve(false); // Resuelve la promesa como 'false' (Cancelado)
    }
  };

  const handleConfirm = () => {
    setIsOpen(false);
    if (modalData.type === 'confirm' && modalData.resolve) {
      modalData.resolve(true); // Resuelve la promesa como 'true' (Confirmado)
    }
  };

  // Determinar colores e iconos según el tipo
  const isDanger = modalData.isDanger;
  const Icon = modalData.type === 'alert' ? Info : (isDanger ? AlertCircle : AlertCircle);
  const iconColor = isDanger ? 'text-red-500 bg-red-100' : 'text-[#50287D] bg-purple-100';
  const confirmBtnClass = isDanger 
    ? 'bg-red-500 hover:bg-red-600 text-white' 
    : 'bg-[#50287D] hover:bg-[#3f1f63] text-white';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Botón de cerrar superior */}
        <div className="flex justify-end p-2">
          <button 
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="px-6 pb-6 pt-0 text-center flex flex-col items-center">
          <div className={`p-4 rounded-full mb-4 ${iconColor}`}>
            <Icon className="w-8 h-8" />
          </div>
          
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            {modalData.title}
          </h3>
          
          <p className="text-slate-600 text-sm leading-relaxed mb-8">
            {modalData.message}
          </p>

          {/* Botonera */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            {modalData.type === 'confirm' && (
              <button 
                onClick={handleClose}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-colors"
              >
                Cancelar
              </button>
            )}
            <button 
              onClick={modalData.type === 'confirm' ? handleConfirm : handleClose}
              className={`flex-1 font-bold py-3 px-4 rounded-xl transition-all shadow-md flex justify-center items-center gap-2 ${confirmBtnClass}`}
            >
              {modalData.type === 'confirm' ? (
                <>Confirmar <Check className="w-4 h-4" /></>
              ) : (
                'Entendido'
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}