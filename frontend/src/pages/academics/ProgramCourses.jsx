import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function ProgramCourses() {
  return (
    <CrudResourcePage
      title="Program-Courses (Subject Plan)"
      subtitle="Map subjects to Program & Semester — directly feeds Timetable Generator & Staff Portal"
      endpoint="/program-courses"
      dataKey="programCourses"
      columns={[
        { key: 'program', label: 'Program', render: (r) => r.program?.name || '—' },
        { key: 'course', label: 'Subject', render: (r) => (r.course ? `${r.course.code} - ${r.course.name}` : '—') },
        { key: 'semester', label: 'Semester' },
        { key: 'regulation', label: 'Regulation', render: (r) => r.regulation?.name || 'Default' },
      ]}
      fields={[
        {
          name: 'program',
          label: 'Program',
          type: 'select',
          required: true,
          optionsEndpoint: '/programs',
          optionsKey: 'programs',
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
        { name: 'semester', label: 'Semester', type: 'number', required: true, placeholder: '3' },
        {
          name: 'regulation',
          label: 'Regulation',
          type: 'select',
          optionsEndpoint: '/regulations',
          optionsKey: 'regulations',
        },
      ]}
    />
  );
}
