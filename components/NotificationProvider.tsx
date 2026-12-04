'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Info,
  AlertTriangle,
  LogOut,
  X,
} from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'variant' | 'duration'>> {
  id: string;
  description?: string;
}

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'default';
  icon?: 'logout' | 'warning';
}

interface NotificationContextType {
  notify: (input: ToastInput) => void;
  notifySuccess: (title: string, description?: string, duration?: number) => void;
  notifyError: (title: string, description?: string, duration?: number) => void;
  notifyInfo: (title: string, description?: string, duration?: number) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

const TOAST_STYLES: Record<
  ToastVariant,
  {
    iconBg: string;
    iconColor: string;
    barColor: string;
    borderAccent: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    iconBg: 'bg-emerald-50 border-emerald-200/80',
    iconColor: 'text-emerald-600',
    barColor: 'bg-emerald-500',
    borderAccent: 'border-zinc-200/90',
    Icon: CheckCircle2,
  },
  error: {
    iconBg: 'bg-red-50 border-red-200/80',
    iconColor: 'text-red-600',
    barColor: 'bg-red-500',
    borderAccent: 'border-red-200/80',
    Icon: AlertCircle,
  },
  warning: {
    iconBg: 'bg-amber-50 border-amber-200/80',
    iconColor: 'text-amber-600',
    barColor: 'bg-amber-500',
    borderAccent: 'border-amber-200/80',
    Icon: AlertTriangle,
  },
  info: {
    iconBg: 'bg-zinc-100 border-zinc-200',
    iconColor: 'text-zinc-800',
    barColor: 'bg-zinc-900',
    borderAccent: 'border-zinc-200/90',
    Icon: Info,
  },
};

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const confirmResolverRef = useRef<((value: boolean) => void) | null>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, description, variant = 'info', duration = 4200 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const newToast: ToastItem = {
        id,
        title,
        description,
        variant,
        duration,
      };

      setToasts((prev) => [...prev.slice(-3), newToast]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const notifySuccess = useCallback(
    (title: string, description?: string, duration?: number) => {
      notify({ title, description, variant: 'success', duration });
    },
    [notify]
  );

  const notifyError = useCallback(
    (title: string, description?: string, duration?: number) => {
      notify({ title, description, variant: 'error', duration: duration ?? 5000 });
    },
    [notify]
  );

  const notifyInfo = useCallback(
    (title: string, description?: string, duration?: number) => {
      notify({ title, description, variant: 'info', duration });
    },
    [notify]
  );

  const resolveConfirm = useCallback((result: boolean) => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(result);
      confirmResolverRef.current = null;
    }
    setDialog(null);
  }, []);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(false);
    }
    setDialog(options);
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
    });
  }, []);

  // Close confirm dialog with Escape key
  useEffect(() => {
    if (!dialog) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        resolveConfirm(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog, resolveConfirm]);

  // Cleanup timers on unmount
  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  const isDanger = dialog?.variant === 'danger';
  const DialogIcon = dialog?.icon === 'logout' ? LogOut : AlertTriangle;

  return (
    <NotificationContext.Provider
      value={{ notify, notifySuccess, notifyError, notifyInfo, confirm }}
    >
      {children}

      {/* Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 right-4 left-4 sm:left-auto sm:w-[380px] z-[100] flex flex-col gap-2.5 pointer-events-none no-print"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.variant];
          const Icon = style.Icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto relative overflow-hidden bg-white/95 backdrop-blur-md border ${style.borderAccent} rounded-2xl shadow-lg shadow-zinc-900/10 p-4 flex items-start gap-3.5 animate-toast-in`}
            >
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBg}`}
              >
                <Icon className={`w-5 h-5 ${style.iconColor}`} />
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-sm font-bold text-zinc-950 leading-snug">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Subtle Auto-Dismiss Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-zinc-100">
                <div
                  className={`h-full ${style.barColor} opacity-85 animate-toast-progress`}
                  style={{ animationDuration: `${toast.duration}ms` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {dialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 no-print"
        >
          {/* Backdrop */}
          <div
            onClick={() => resolveConfirm(false)}
            className="fixed inset-0 bg-zinc-950/45 backdrop-blur-sm animate-backdrop-in"
          />

          {/* Modal Card */}
          <div className="relative z-10 w-full max-w-md bg-white border border-zinc-200/90 rounded-2xl shadow-2xl shadow-zinc-950/15 p-6 sm:p-7 animate-modal-in">
            <button
              type="button"
              onClick={() => resolveConfirm(false)}
              aria-label="Tutup"
              className="absolute top-4 right-4 p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                  isDanger
                    ? 'bg-red-50 border-red-200/80 text-red-600'
                    : 'bg-zinc-100 border-zinc-200 text-zinc-900'
                }`}
              >
                <DialogIcon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0 pr-5">
                <h2
                  id="confirm-dialog-title"
                  className="text-lg font-extrabold tracking-tight text-zinc-950 leading-snug"
                >
                  {dialog.title}
                </h2>
                {dialog.description && (
                  <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">
                    {dialog.description}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-bold transition-colors"
              >
                {dialog.cancelLabel || 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors shadow-sm ${
                  isDanger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-zinc-950 hover:bg-zinc-800'
                }`}
              >
                {dialog.confirmLabel || 'Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return ctx;
}
