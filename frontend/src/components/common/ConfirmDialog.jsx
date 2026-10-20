import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MdWarning, MdInfo, MdErrorOutline } from 'react-icons/md';

const variantConfig = {
  danger: {
    icon: MdErrorOutline,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    confirmBg: 'bg-[#DC2626] hover:bg-red-700',
  },
  warning: {
    icon: MdWarning,
    iconBg: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    confirmBg: 'bg-[#D97706] hover:bg-yellow-700',
  },
  info: {
    icon: MdInfo,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    confirmBg: 'bg-blue-600 hover:bg-blue-700',
  },
};

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm',
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm',
  destructive = false,
  variant,
}) {
  const resolvedVariant = variant || (destructive ? 'danger' : 'info');
  const cfg = variantConfig[resolvedVariant] ?? variantConfig.info;
  const IconComp = cfg.icon;

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm p-6 z-10">
        <div className={`w-12 h-12 rounded-full ${cfg.iconBg} flex items-center justify-center mb-4`}>
          <IconComp className={`text-xl ${cfg.iconColor}`} />
        </div>

        <h3 className="text-base font-semibold text-[#243047] mb-2">{title}</h3>
        {message && (
          <p className="text-sm text-[#64748B] mb-5">{message}</p>
        )}

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#64748B] bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${cfg.confirmBg}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
