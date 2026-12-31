import React from 'react';
import ReportTablePage from '../../components/common/ReportTablePage.jsx';

export default function FacultyReport() {
  return (
    <ReportTablePage
      title="Faculty Report"
      subtitle="Department-wise faculty qualifications, experience, and publications"
      endpoint="/academics/faculty?limit=200"
      filename="faculty-report"
      columns={[
        { key: 'facultyId', label: 'Faculty ID' },
        {
          key: 'name',
          label: 'Faculty Name',
          render: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
          exportValue: (r) => `${r.user?.firstName || ''} ${r.user?.lastName || ''}`,
        },
        {
          key: 'department',
          label: 'Department',
          render: (r) => r.department?.name || '—',
          exportValue: (r) => r.department?.name || '',
        },
        { key: 'specialization', label: 'Specialization' },
        { key: 'experience', label: 'Experience (Yrs)' },
        { key: 'publications', label: 'Publications' },
      ]}
    />
  );
}
