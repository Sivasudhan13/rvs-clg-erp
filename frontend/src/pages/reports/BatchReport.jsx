import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function BatchReport() {
  return (
    <ReportTablePage
      title="Batch Report"
      subtitle="Active batches, degree programs, and current semesters"
      endpoint="/batches?limit=200"
      filename="batch-report"
      columns={[
        { key: 'name', label: 'Batch Name' },
        {
          key: 'program',
          label: 'Program',
          render: (r) => r.program?.name || '—',
          exportValue: (r) => r.program?.name || '',
        },
        {
          key: 'academicYear',
          label: 'Academic Year',
          render: (r) => r.academicYear?.name || '—',
          exportValue: (r) => r.academicYear?.name || '',
        },
        { key: 'startYear', label: 'Start Year' },
        { key: 'endYear', label: 'End Year' },
        { key: 'currentSemester', label: 'Semester' },
      ]}
    />
  );
}
