import React from 'react';

const ICONS = {
  info: 'ℹ️',
  warning: '⚠️',
  success: '✅',
  error: '❌',
  delete: '🗑️',
  exit: '🚪',
  time: '⏱️'
};

export const OpoModal = React.memo(({ modal, onClose }) => {
  if (!modal) return null;

  const isDestructive = modal.icon === 'delete' || modal.icon === 'exit';

  return (
    <div
      className="opo-overlay"
      onClick={modal.type === 'alert' ? modal.onConfirm : undefined}
    >
      <div className="opo-modal-box" onClick={e => e.stopPropagation()}>
        <div className={`opo-modal-ic ${modal.icon || 'info'}`}>
          {ICONS[modal.icon] || '💬'}
        </div>
        <p className="opo-modal-title">{modal.title}</p>
        <p className="opo-modal-msg">{modal.message}</p>
        <div className="opo-modal-btns">
          {modal.type === 'alert' && (
            <button className="opo-mbtn-ok" onClick={modal.onConfirm}>
              Entendido
            </button>
          )}
          {modal.type === 'confirm' && (
            <>
              <button className="opo-mbtn-cancel" onClick={modal.onCancel}>
                {modal.cancelText}
              </button>
              <button
                className={isDestructive ? 'opo-mbtn-del' : 'opo-mbtn-ok'}
                onClick={modal.onConfirm}
              >
                {modal.confirmText}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

OpoModal.displayName = 'OpoModal';
