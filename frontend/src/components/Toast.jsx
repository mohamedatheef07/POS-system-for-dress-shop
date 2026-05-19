import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

// Custom helper to dispatch notifications from any React code
export const toast = {
  success: (msg, duration = 3500) => dispatchToast(msg, 'success', duration),
  error: (msg, duration = 4000) => dispatchToast(msg, 'error', duration),
  warning: (msg, duration = 4000) => dispatchToast(msg, 'warning', duration),
  info: (msg, duration = 3500) => dispatchToast(msg, 'info', duration)
};

const dispatchToast = (message, type, duration) => {
  const event = new CustomEvent('toast-notify', { detail: { message, type, duration } });
  window.dispatchEvent(event);
};

const Toast = () => {
  const [activeToast, setActiveToast] = useState(null);

  useEffect(() => {
    let timer;
    const handleNotify = (e) => {
      const { message, type, duration } = e.detail;
      
      // Reset any active timer
      if (timer) clearTimeout(timer);
      
      setActiveToast({ message, type, id: Date.now() });

      timer = setTimeout(() => {
        setActiveToast(null);
      }, duration);
    };

    window.addEventListener('toast-notify', handleNotify);
    return () => {
      window.removeEventListener('toast-notify', handleNotify);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!activeToast) return null;

  const styles = {
    success: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      border: 'border-emerald-200 dark:border-emerald-900/30',
      text: 'text-emerald-800 dark:text-emerald-300',
      icon: CheckCircle2,
      iconColor: 'text-emerald-500'
    },
    error: {
      bg: 'bg-rose-50 dark:bg-rose-950/40',
      border: 'border-rose-200 dark:border-rose-900/30',
      text: 'text-rose-800 dark:text-rose-300',
      icon: XCircle,
      iconColor: 'text-rose-500'
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      border: 'border-amber-200 dark:border-amber-900/30',
      text: 'text-amber-800 dark:text-amber-300',
      icon: AlertTriangle,
      iconColor: 'text-amber-500'
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      border: 'border-blue-200 dark:border-blue-900/30',
      text: 'text-blue-800 dark:text-blue-300',
      icon: Info,
      iconColor: 'text-blue-500'
    }
  };

  const current = styles[activeToast.type] || styles.info;
  const Icon = current.icon;

  return (
    <div class="fixed top-4 right-4 z-50 animate-bounce-short pointer-events-auto">
      <div class={`
        flex items-center space-x-3 px-4 py-3 rounded-2xl border shadow-premium max-w-sm transition-all duration-300
        ${current.bg} ${current.border} ${current.text}
      `}>
        <Icon className={`w-5 h-5 flex-shrink-0 ${current.iconColor}`} />
        <p class="text-sm font-medium pr-2 leading-snug">{activeToast.message}</p>
        <button
          onClick={() => setActiveToast(null)}
          class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded-lg hover:bg-slate-200/40 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
