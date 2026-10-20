import React from 'react';
import { MdPerson } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function StudentProfile() {
  return (
    <div>
      <PageHeader title="Student Profile" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdPerson} title="Student Profile" description="Select a student to view their profile." />
      </div>
    </div>
  );
}
