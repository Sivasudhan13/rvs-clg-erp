import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function LessonPlans() {
  return (
    <CrudResourcePage
      title="Lesson Plans"
      subtitle="Plan unit-wise syllabus hours and track completion"
      endpoint="/academics/lesson-plans"
      dataKey="lessonPlans"
      columns={[
        { key: 'course', label: 'Course', render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—') },
        { key: 'batch', label: 'Batch', render: (r) => r.batch?.name || '—' },
        { key: 'semester', label: 'Sem' },
        { key: 'unitNumber', label: 'Unit #' },
        { key: 'unitTitle', label: 'Unit Title' },
        {
          key: 'hours',
          label: 'Completed / Total Hrs',
          render: (r) => `${r.completedHours ?? 0} / ${r.totalHours ?? 0}`,
        },
      ]}
      fields={[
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
          optionLabel: (f) => `${f.user?.firstName || ''} ${f.user?.lastName || ''} (${f.facultyId})`,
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
        { name: 'unitNumber', label: 'Unit Number', type: 'number', required: true, placeholder: '1' },
        { name: 'unitTitle', label: 'Unit Title', required: true, placeholder: 'Trees & Graphs' },
        { name: 'totalHours', label: 'Total Hours', type: 'number', placeholder: '10' },
      ]}
    />
  );
}
