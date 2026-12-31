import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function AssessmentComponents() {
  return (
    <CrudResourcePage
      title="Internal Assessment Components"
      subtitle="Configure IAT-1, IAT-2, Model Exam, Assignment, and Practical assessment components"
      endpoint="/academics/assessments"
      dataKey="assessments"
      columns={[
        { key: 'name', label: 'Component Name' },
        { key: 'type', label: 'Type', render: (r) => <span className="uppercase">{r.type}</span> },
        { key: 'course', label: 'Course', render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—') },
        { key: 'batch', label: 'Batch', render: (r) => r.batch?.name || '—' },
        { key: 'maxMarks', label: 'Max Marks' },
        { key: 'weightage', label: 'Weightage (%)' },
      ]}
      fields={[
        { name: 'name', label: 'Assessment Name', required: true, placeholder: 'Internal Assessment Test 1' },
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          required: true,
          options: ['internal', 'external', 'assignment', 'quiz'],
        },
        {
          name: 'course',
          label: 'Course',
          type: 'select',
          required: true,
          optionsEndpoint: '/courses',
          optionsKey: 'courses',
          optionLabel: (c) => `${c.code} - ${c.name}`,
        },
        {
          name: 'batch',
          label: 'Batch',
          type: 'select',
          required: true,
          optionsEndpoint: '/batches',
          optionsKey: 'batches',
        },
        {
          name: 'faculty',
          label: 'Faculty',
          type: 'select',
          required: true,
          optionsEndpoint: '/academics/faculty',
          optionsKey: 'faculty',
          optionLabel: (f) => `${f.user?.firstName || ''} ${f.user?.lastName || ''}`,
        },
        {
          name: 'academicYear',
          label: 'Academic Year',
          type: 'select',
          required: true,
          optionsEndpoint: '/academic-years',
          optionsKey: 'academicYears',
        },
        { name: 'semester', label: 'Semester', type: 'number', required: true, placeholder: '3' },
        { name: 'maxMarks', label: 'Max Marks', type: 'number', required: true, placeholder: '50' },
        { name: 'weightage', label: 'Weightage %', type: 'number', placeholder: '20' },
        { name: 'date', label: 'Exam Date', type: 'date', required: true },
      ]}
    />
  );
}
