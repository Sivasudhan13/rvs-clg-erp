import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function LessonPlanReport() {
  return (
    <ReportTablePage
      title="Lesson Plan Report"
      subtitle="Syllabus coverage and unit-wise lesson plan completion hours"
      endpoint="/academics/lesson-plans?limit=200"
      filename="lesson-plan-report"
      columns={[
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
        { key: 'semester', label: 'Sem' },
        { key: 'unitNumber', label: 'Unit #' },
        { key: 'unitTitle', label: 'Unit Title' },
        { key: 'completedHours', label: 'Completed Hrs' },
        { key: 'totalHours', label: 'Total Hrs' },
      ]}
    />
  );
}
