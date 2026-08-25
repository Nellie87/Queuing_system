import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function ErrorPopup({ title = 'Something went wrong', message, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!message) return undefined;

    closeRef.current?.focus();

    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [message, onClose]);

  if (!message) return null;

  return createPortal(
    <div className="error-popup-backdrop" onClick={onClose} role="presentation">
      <div
        className="error-popup"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="error-popup-title"
        aria-describedby="error-popup-message"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="error-popup-icon" aria-hidden="true">
          !
        </div>
        <h2 id="error-popup-title" className="error-popup-title">
          {title}
        </h2>
        <p id="error-popup-message" className="error-popup-message">
          {message}
        </p>
        <button ref={closeRef} type="button" className="error-popup-btn" onClick={onClose}>
          OK
        </button>
      </div>
    </div>,
    document.body
  );
}
