import React from 'react';
import { MdPerson } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function FacultyReport() {
  return (
    <div>
      <PageHeader title="Faculty Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdPerson} title="Faculty Report" description="Faculty report module is under development." />
      </div>
    </div>
  );
}
