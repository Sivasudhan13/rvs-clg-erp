import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function ResultReport() {
  return (
    <ReportTablePage
      title="Results & Marks Report"
      subtitle="Student mark entries, pass/fail analysis, and percentage breakdown"
      endpoint="/academics/marks?limit=200"
      filename="results-report"
      columns={[
        {
          key: 'student',
          label: 'Student',
          render: (r) => (r.student?.user ? `${r.student.user.firstName} ${r.student.user.lastName}` : r.student?.rollNumber || '—'),
          exportValue: (r) => (r.student?.user ? `${r.student.user.firstName} ${r.student.user.lastName}` : r.student?.rollNumber || ''),
        },
        {
          key: 'course',
          label: 'Course',
          render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—'),
          exportValue: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : ''),
        },
        {
          key: 'assessment',
          label: 'Assessment',
          render: (r) => r.assessment?.name || '—',
          exportValue: (r) => r.assessment?.name || '',
        },
        { key: 'marksObtained', label: 'Marks Obtained' },
        { key: 'maxMarks', label: 'Max Marks' },
      ]}
    />
  );
}
