import React, { useEffect } from 'react';
import { MdCheckCircle, MdError, MdWarning, MdInfo, MdClose } from 'react-icons/md';
import { useToast } from '../../hooks/useToast.jsx';

const config = {
  success: {
    border: 'border-[#168447]',
    bg: 'bg-green-50',
    text: 'text-green-800',
    Icon: MdCheckCircle,
    iconColor: 'text-[#168447]',
  },
  error: {
    border: 'border-[#DC2626]',
    bg: 'bg-red-50',
    text: 'text-red-800',
    Icon: MdError,
    iconColor: 'text-[#DC2626]',
  },
  warning: {
    border: 'border-[#D97706]',
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    Icon: MdWarning,
    iconColor: 'text-[#D97706]',
  },
  info: {
    border: 'border-[#2563EB]',
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    Icon: MdInfo,
    iconColor: 'text-[#2563EB]',
  },
};

function ToastItem({ toast, onDismiss }) {
  const cfg = config[toast.type] ?? config.info;
  const { Icon } = cfg;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-lg shadow-lg px-4 py-3 border-l-4
        ${cfg.border} ${cfg.bg} ${cfg.text} transition-all duration-200`}
      style={{ minWidth: '280px', maxWidth: '380px' }}
    >
      <Icon className={`text-lg flex-shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="flex-shrink-0 text-current opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss notification"
      >
        <MdClose className="text-base" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
      ))}
    </div>
  );
}
