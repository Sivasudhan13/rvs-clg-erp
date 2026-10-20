import React from 'react';

const statusStyles = {
  // User / generic
  active:      'bg-green-100 text-green-700',
  inactive:    'bg-gray-100 text-gray-600',
  pending:     'bg-yellow-100 text-yellow-700',
  // Student
  enrolled:    'bg-blue-100 text-blue-700',
  graduated:   'bg-purple-100 text-purple-700',
  dropped:     'bg-red-100 text-red-700',
  // Attendance
  present:     'bg-green-100 text-green-700',
  absent:      'bg-red-100 text-red-700',
  late:        'bg-orange-100 text-orange-700',
  excused:     'bg-blue-100 text-blue-700',
  // Lesson plan
  planned:     'bg-blue-100 text-blue-700',
  completed:   'bg-green-100 text-green-700',
  postponed:   'bg-yellow-100 text-yellow-700',
  // Role badges
  super_admin: 'bg-red-100 text-red-700',
  admin:       'bg-orange-100 text-orange-700',
  hod:         'bg-purple-100 text-purple-700',
  faculty:     'bg-blue-100 text-blue-700',
  student:     'bg-green-100 text-green-700',
  staff:       'bg-gray-100 text-gray-600',
};

const defaultStyle = 'bg-gray-100 text-gray-600';

export default function StatusBadge({ status }) {
  const normalized = status?.toLowerCase() ?? '';
  const style = statusStyles[normalized] ?? defaultStyle;
  // Format label: replace underscores with spaces, then title-case each word
  const label = normalized
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
