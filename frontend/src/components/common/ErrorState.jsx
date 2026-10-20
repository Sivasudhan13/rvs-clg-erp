import React from 'react';
import { MdErrorOutline } from 'react-icons/md';

export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <MdErrorOutline className="text-[#DC2626] text-2xl" />
      </div>
      <h3 className="text-sm font-semibold text-[#243047] mb-1">{title}</h3>
      {message && (
        <p className="text-sm text-[#64748B] max-w-xs">{message}</p>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 text-sm font-medium bg-[#DC2626] text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
