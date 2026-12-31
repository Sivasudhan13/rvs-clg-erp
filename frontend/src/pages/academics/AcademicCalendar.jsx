import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function AcademicCalendar() {
  return (
    <CrudResourcePage
      title="Academic Calendar & Years"
      subtitle="Configure academic years, term start/end dates, and active calendar"
      endpoint="/academic-years"
      dataKey="academicYears"
      columns={[
        { key: 'name', label: 'Academic Year' },
        {
          key: 'startDate',
          label: 'Start Date',
          render: (r) => (r.startDate ? new Date(r.startDate).toLocaleDateString() : '—'),
        },
        {
          key: 'endDate',
          label: 'End Date',
          render: (r) => (r.endDate ? new Date(r.endDate).toLocaleDateString() : '—'),
        },
        {
          key: 'isCurrent',
          label: 'Status',
          render: (r) => (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                r.isCurrent ? 'bg-emerald-50 text-[#168447]' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {r.isCurrent ? 'Current' : 'Archived'}
            </span>
          ),
        },
      ]}
      fields={[
        { name: 'name', label: 'Academic Year', required: true, placeholder: '2025-26' },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
      ]}
    />
  );
}
