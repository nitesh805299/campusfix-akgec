import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    classes:
      'border-emerald-500/30 bg-emerald-950/90 text-emerald-100 dark:bg-emerald-950/95',
    iconColor: 'text-emerald-400',
  },
  error: {
    icon: AlertCircle,
    classes: 'border-rose-500/30 bg-rose-950/90 text-rose-100 dark:bg-rose-950/95',
    iconColor: 'text-rose-400',
  },
  warning: {
    icon: ShieldAlert,
    classes: 'border-amber-500/30 bg-amber-950/90 text-amber-100 dark:bg-amber-950/95',
    iconColor: 'text-amber-400',
  },
  info: {
    icon: Info,
    classes: 'border-slate-500/30 bg-slate-900/95 text-slate-100',
    iconColor: 'text-sky-400',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, type = 'info', duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:top-20"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.22 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${cfg.classes}`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
                <div className="min-w-0 flex-1">
                  {toast.title && (
                    <p className="text-sm font-semibold leading-tight">{toast.title}</p>
                  )}
                  {toast.message && (
                    <p className="mt-1 text-xs leading-relaxed opacity-90">{toast.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="rounded-lg p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
