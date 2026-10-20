import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { MdClose } from 'react-icons/md';

const sizeMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
}) {
  const closeBtnRef = useRef(null);

  // Focus close button on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => closeBtnRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Escape key closes
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxW = sizeMap[size] ?? sizeMap.md;

  return createPortal(
    <div
      className="fixed inset-0 z-40"
      aria-modal="true"
      role="dialog"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Panel wrapper */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className={`relative bg-white rounded-xl shadow-xl w-full ${maxW}
            transition-all duration-200 scale-100 opacity-100`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
            <h2
              id="modal-title"
              className="text-base font-semibold text-[#243047]"
            >
              {title}
            </h2>
            {showCloseButton && (
              <button
                ref={closeBtnRef}
                onClick={onClose}
                className="text-[#64748B] hover:text-[#243047] rounded-md p-1 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-[#168447]/40"
                aria-label="Close modal"
              >
                <MdClose className="text-xl" />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}
