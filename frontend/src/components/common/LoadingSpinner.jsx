import React from 'react';

const sizes = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-[3px]',
};

export default function LoadingSpinner({ size = 'md', fullPage = false, className = '' }) {
  const spinner = (
    <div className="flex items-center justify-center">
      <div
        className={`${sizes[size]} border-gray-200 border-t-[#168447] rounded-full animate-spin ${className}`}
      />
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/70 z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
