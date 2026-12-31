import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function Courses() {
  return (
    <CrudResourcePage
      title="Courses & Subjects"
      subtitle="Manage theory, laboratory, elective, and project subjects"
      endpoint="/courses"
      dataKey="courses"
      columns={[
        { key: 'code', label: 'Course Code' },
        { key: 'name', label: 'Course Name' },
        { key: 'department', label: 'Department', render: (r) => r.department?.name || '—' },
        { key: 'credits', label: 'Credits' },
        { key: 'type', label: 'Type', render: (r) => <span className="capitalize">{r.type}</span> },
      ]}
      fields={[
        { name: 'code', label: 'Course Code', required: true, placeholder: 'CS3401' },
        { name: 'name', label: 'Course Name', required: true, placeholder: 'Algorithms' },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          required: true,
          optionsEndpoint: '/departments',
          optionsKey: 'departments',
        },
        { name: 'credits', label: 'Credits', type: 'number', required: true, placeholder: '3' },
        {
          name: 'type',
          label: 'Course Type',
          type: 'select',
          required: true,
          options: ['theory', 'lab', 'practical', 'elective', 'project'],
        },
      ]}
    />
  );
}
