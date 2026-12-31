import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function HallManagement() {
  return (
    <CrudResourcePage
      title="Hall & Classroom Management"
      subtitle="Manage lecture halls, laboratories, and examination halls"
      endpoint="/halls"
      dataKey="halls"
      columns={[
        { key: 'name', label: 'Hall / Room Name' },
        { key: 'building', label: 'Building / Block' },
        { key: 'floor', label: 'Floor' },
        { key: 'capacity', label: 'Capacity' },
        { key: 'type', label: 'Type', render: (r) => <span className="capitalize">{r.type}</span> },
      ]}
      fields={[
        { name: 'name', label: 'Hall Name', required: true, placeholder: 'LH-101' },
        { name: 'building', label: 'Building', placeholder: 'Main Block' },
        { name: 'floor', label: 'Floor', placeholder: '1st Floor' },
        { name: 'capacity', label: 'Seating Capacity', type: 'number', required: true, placeholder: '60' },
        {
          name: 'type',
          label: 'Room Type',
          type: 'select',
          required: true,
          options: ['classroom', 'lab', 'seminar_hall'],
        },
      ]}
    />
  );
}
