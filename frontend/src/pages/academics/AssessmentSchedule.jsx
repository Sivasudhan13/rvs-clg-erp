import React from 'react';
import { MdEventNote } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AssessmentSchedule() {
  return (
    <div>
      <PageHeader title="Internal Assessment Schedule" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdEventNote} title="Assessment Schedule" description="Internal assessment schedule module is under development." />
      </div>
    </div>
  );
}
