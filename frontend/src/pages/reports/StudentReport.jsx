import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function StudentReport() {
  return (
    <ReportTablePage
      title="Student Report"
      subtitle="Complete student strength, batch allocation, and enrollment status"
      endpoint="/academics/students?limit=200"
      filename="student-report"
      columns={[
        { key: 'studentId', label: 'Student ID' },
        { key: 'rollNumber', label: 'Roll No' },
        {
          key: 'name',
          label: 'Student Name',
          render: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
          exportValue: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
        },
        {
          key: 'email',
          label: 'Email',
          render: (r) => r.user?.email || '—',
          exportValue: (r) => r.user?.email || '',
        },
        {
          key: 'batch',
          label: 'Batch',
          render: (r) => r.batch?.name || '—',
          exportValue: (r) => r.batch?.name || '',
        },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
