import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* ── Toast context ── */
const ToastContext = createContext(null);

const ICONS = {
  success: 'check_circle',
  error:   'error',
  warning: 'warning',
  info:    'info',
};

const STYLES = {
  success: 'bg-secondary/10 border-secondary/20 text-secondary',
  error:   'bg-error-container border-error/20 text-error',
  warning: 'bg-amber-50 border-amber-200 text-amber-700',
  info:    'bg-surface-container-low border-outline-variant text-on-surface',
};

function ToastItem({ id, message, type = 'success', onRemove }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Slide in
    const t1 = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 3.5s
    const t2 = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(id), 300);
    }, 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [id, onRemove]);

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg
                  text-[13.5px] font-medium max-w-sm w-full
                  transition-all duration-300 ease-out
                  ${STYLES[type]}
                  ${visible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}
    >
      <span
        className="material-symbols-outlined text-[20px] flex-shrink-0"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        {ICONS[type]}
      </span>
      <span className="flex-1 leading-snug">{message}</span>
      <button
        onClick={() => { setVisible(false); setTimeout(() => onRemove(id), 300); }}
        className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        <span className="material-symbols-outlined text-[16px]">close</span>
      </button>
    </div>
  );
}

/* ── Provider ── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const addToast = useCallback((message, type = 'success') => {
    const id = ++counter.current;
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      {/* Toast container — bottom-right */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ── Hook ── */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');

  return {
    success: (msg) => ctx(msg, 'success'),
    error:   (msg) => ctx(msg, 'error'),
    warning: (msg) => ctx(msg, 'warning'),
    info:    (msg) => ctx(msg, 'info'),
  };
}
