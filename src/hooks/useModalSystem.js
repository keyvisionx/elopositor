import { useState, useRef, useEffect } from 'react';

export function useModalSystem() {
  const [modal, setModal] = useState(null);
  const modalRef = useRef(null);

  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  const showAlert = (title, message, icon = 'info') =>
    new Promise(resolve => setModal({
      type: 'alert',
      title,
      message,
      icon,
      onConfirm: () => { setModal(null); resolve(); }
    }));

  const showConfirm = (title, message, icon = 'warning', confirmText = 'Confirmar', cancelText = 'Cancelar') =>
    new Promise(resolve => setModal({
      type: 'confirm',
      title,
      message,
      icon,
      confirmText,
      cancelText,
      onConfirm: () => { setModal(null); resolve(true); },
      onCancel: () => { setModal(null); resolve(false); }
    }));

  return { modal, setModal, modalRef, showAlert, showConfirm };
}
