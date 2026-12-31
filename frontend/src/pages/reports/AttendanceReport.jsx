import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function AttendanceReport() {
  return (
    <ReportTablePage
      title="Attendance Report"
      subtitle="Session-wise attendance logs with present & absent counts"
      endpoint="/academics/attendance?limit=200"
      filename="attendance-report"
      columns={[
        {
          key: 'date',
          label: 'Date',
          render: (r) => (r.date ? new Date(r.date).toLocaleDateString() : '—'),
          exportValue: (r) => (r.date ? new Date(r.date).toLocaleDateString() : ''),
        },
        { key: 'period', label: 'Period' },
        {
          key: 'course',
          label: 'Course',
          render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—'),
          exportValue: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : ''),
        },
        {
          key: 'batch',
          label: 'Batch',
          render: (r) => r.batch?.name || '—',
          exportValue: (r) => r.batch?.name || '',
        },
        {
          key: 'presentCount',
          label: 'Present',
          render: (r) => (r.records || []).filter((x) => x.status === 'present').length,
          exportValue: (r) => (r.records || []).filter((x) => x.status === 'present').length,
        },
        {
          key: 'absentCount',
          label: 'Absent',
          render: (r) => (r.records || []).filter((x) => x.status === 'absent').length,
          exportValue: (r) => (r.records || []).filter((x) => x.status === 'absent').length,
        },
      ]}
    />
  );
}
