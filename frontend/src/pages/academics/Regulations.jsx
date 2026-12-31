import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function Regulations() {
  return (
    <CrudResourcePage
      title="Anna University Regulations"
      subtitle="Configure regulation versions (e.g. R2021, R2025) for student batches"
      endpoint="/regulations"
      dataKey="regulations"
      columns={[
        { key: 'name', label: 'Regulation Name' },
        { key: 'year', label: 'Year' },
        { key: 'department', label: 'Department', render: (r) => r.department?.name || 'All' },
        { key: 'description', label: 'Description' },
      ]}
      fields={[
        { name: 'name', label: 'Regulation Name', required: true, placeholder: 'Regulation 2021' },
        { name: 'year', label: 'Year', type: 'number', required: true, placeholder: '2021' },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          optionsEndpoint: '/departments',
          optionsKey: 'departments',
        },
        { name: 'description', label: 'Description', placeholder: 'Applicable from 2021 batch' },
      ]}
    />
  );
}
