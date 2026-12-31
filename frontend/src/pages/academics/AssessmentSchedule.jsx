import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function AssessmentSchedule() {
  return (
    <CrudResourcePage
      title="Assessment & Examination Schedule"
      subtitle="View and schedule internal tests, model exams, and university assessments"
      endpoint="/academics/assessments"
      dataKey="assessments"
      canCreate={false}
      columns={[
        {
          key: 'date',
          label: 'Exam Date',
          render: (r) => (r.date ? new Date(r.date).toLocaleDateString() : '—'),
        },
        { key: 'name', label: 'Assessment' },
        { key: 'type', label: 'Type', render: (r) => <span className="uppercase">{r.type}</span> },
        { key: 'course', label: 'Subject', render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—') },
        { key: 'batch', label: 'Batch', render: (r) => r.batch?.name || '—' },
        { key: 'semester', label: 'Sem' },
        { key: 'maxMarks', label: 'Max Marks' },
      ]}
      fields={[]}
    />
  );
}
