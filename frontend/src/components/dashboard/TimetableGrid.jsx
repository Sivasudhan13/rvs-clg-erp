import React from 'react';
import EmptyState from '../common/EmptyState.jsx';
import { MdSchedule } from 'react-icons/md';

const COLUMNS = [
  { key: 'period', label: 'Hour' },
  { key: 'time', label: 'Time' },
  { key: 'course', label: 'Course' },
  { key: 'batch', label: 'Batch' },
  { key: 'department', label: 'Dept' },
  { key: 'classroom', label: 'Classroom' },
];

export default function TimetableGrid({ timetable = [], date }) {
  if (!timetable || timetable.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <h3 className="text-sm font-semibold text-[#243047]">Daily Timetable</h3>
          {date && (
            <p className="text-xs text-[#64748B] mt-0.5">
              {new Date(date).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          )}
        </div>
        <EmptyState
          title="No classes scheduled"
          description="There are no classes for this day."
          icon={MdSchedule}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E2E8F0]">
        <h3 className="text-sm font-semibold text-[#243047]">Daily Timetable</h3>
        {date && (
          <p className="text-xs text-[#64748B] mt-0.5">
            {new Date(date).toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-[#E2E8F0]">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-2.5 text-left text-xs font-semibold text-[#64748B] uppercase tracking-wider whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timetable.map((slot, idx) => (
              <tr
                key={idx}
                className={`border-b border-[#E2E8F0] hover:bg-gray-50 transition-colors
                  ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
              >
                <td className="px-4 py-2 text-[#243047] font-medium">{slot.period}</td>
                <td className="px-4 py-2 text-[#64748B] whitespace-nowrap">
                  {slot.startTime} – {slot.endTime}
                </td>
                <td className="px-4 py-2 text-[#243047]">{slot.course}</td>
                <td className="px-4 py-2 text-[#64748B]">{slot.batch}</td>
                <td className="px-4 py-2 text-[#64748B]">{slot.department}</td>
                <td className="px-4 py-2 text-[#64748B]">{slot.classroom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
