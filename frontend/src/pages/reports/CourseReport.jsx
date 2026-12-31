import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function CourseReport() {
  return (
    <ReportTablePage
      title="Course Report"
      subtitle="All theory, laboratory, and elective courses by department and credits"
      endpoint="/courses?limit=200"
      filename="course-report"
      columns={[
        { key: 'code', label: 'Course Code' },
        { key: 'name', label: 'Course Name' },
        {
          key: 'department',
          label: 'Department',
          render: (r) => r.department?.name || '—',
          exportValue: (r) => r.department?.name || '',
        },
        { key: 'credits', label: 'Credits' },
        { key: 'type', label: 'Type' },
      ]}
    />
  );
}
