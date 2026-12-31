import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function Programs() {
  return (
    <CrudResourcePage
      title="Programs & Degrees"
      subtitle="Manage B.E., B.Tech, and M.E. degree programs across departments"
      endpoint="/programs"
      dataKey="programs"
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Program Name' },
        { key: 'degree', label: 'Degree' },
        { key: 'duration', label: 'Duration (Yrs)' },
        { key: 'department', label: 'Department', render: (r) => r.department?.name || '—' },
      ]}
      fields={[
        { name: 'code', label: 'Program Code', required: true, placeholder: 'BE-CSE' },
        { name: 'name', label: 'Program Name', required: true, placeholder: 'B.E. Computer Science' },
        { name: 'degree', label: 'Degree', required: true, placeholder: 'B.E.' },
        { name: 'duration', label: 'Duration (Years)', type: 'number', required: true, placeholder: '4' },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          required: true,
          optionsEndpoint: '/departments',
          optionsKey: 'departments',
        },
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
