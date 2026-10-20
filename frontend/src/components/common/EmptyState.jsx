import React from 'react';
import { MdInbox } from 'react-icons/md';

export default function EmptyState({
  title = 'No data found',
  description,
  icon: Icon = MdInbox,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="text-[#64748B] text-2xl" />
      </div>
      <h3 className="text-sm font-semibold text-[#243047] mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-[#64748B] max-w-xs">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-4 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
