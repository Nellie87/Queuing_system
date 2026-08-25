import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const DEFAULT_DURATION = {
  success: 3500,
  error: 5000,
};

export function useToasts() {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'success') => {
    if (!message) return;
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((prev) => [...prev.slice(-4), { id, message, type }]);
  }, []);

  return { toasts, toast, dismiss };
}

function ToastItem({ item, onDismiss }) {
  useEffect(() => {
    const ms = DEFAULT_DURATION[item.type] ?? DEFAULT_DURATION.success;
    const timer = setTimeout(() => onDismiss(item.id), ms);
    return () => clearTimeout(timer);
  }, [item, onDismiss]);

  return (
    <div
      className={`toast toast-${item.type}`}
      role={item.type === 'error' ? 'alert' : 'status'}
    >
      <span className="toast-icon" aria-hidden="true">
        {item.type === 'error' ? '!' : '✓'}
      </span>
      <p className="toast-message">{item.message}</p>
      <button
        type="button"
        className="toast-dismiss"
        aria-label="Dismiss"
        onClick={() => onDismiss(item.id)}
      >
        ×
      </button>
    </div>
  );
}

export default function Toaster({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return createPortal(
    <div className="toaster" aria-live="polite" aria-relevant="additions">
      {toasts.map((item) => (
        <ToastItem key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>,
    document.body
  );
}
