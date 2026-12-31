import React from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';

export default function FeeStructures() {
  return (
    <CrudResourcePage
      title="Fee Structure Master"
      subtitle="Configure Tuition, Examination, Lab & Library, and Transport fee heads per Batch & Quota"
      endpoint="/accounts/fee-structures"
      dataKey="structures"
      columns={[
        { key: 'name', label: 'Fee Structure Name' },
        { key: 'department', label: 'Dept', render: (r) => r.department?.code || 'All' },
        { key: 'batch', label: 'Batch', render: (r) => r.batch?.name || 'All' },
        { key: 'quota', label: 'Quota' },
        { key: 'tuitionFee', label: 'Tuition (₹)' },
        { key: 'examFee', label: 'Exam (₹)' },
        { key: 'totalAmount', label: 'Total (₹)', render: (r) => <strong>₹{r.totalAmount?.toLocaleString()}</strong> },
      ]}
      fields={[
        { name: 'name', label: 'Structure Name', required: true, placeholder: 'B.E. CSE 2024-25 Sem 1' },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          optionsEndpoint: '/departments',
          optionsKey: 'departments',
        },
        {
          name: 'batch',
          label: 'Batch',
          type: 'select',
          optionsEndpoint: '/batches',
          optionsKey: 'batches',
        },
        {
          name: 'quota',
          label: 'Quota',
          type: 'select',
          options: ['All', 'TNEA Government', 'Management', 'NRI', 'Lateral Entry'],
        },
        { name: 'semester', label: 'Semester', type: 'number', placeholder: '1' },
        { name: 'tuitionFee', label: 'Tuition Fee (₹)', type: 'number', required: true, placeholder: '50000' },
        { name: 'examFee', label: 'Exam Fee (₹)', type: 'number', placeholder: '2500' },
        { name: 'labLibraryFee', label: 'Lab & Library Fee (₹)', type: 'number', placeholder: '5000' },
        { name: 'transportFee', label: 'Transport Fee (₹)', type: 'number', placeholder: '0' },
        { name: 'otherFee', label: 'Other Fee (₹)', type: 'number', placeholder: '0' },
      ]}
    />
  );
}
