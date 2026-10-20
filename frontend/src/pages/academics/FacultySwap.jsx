import React from 'react';
import { MdSwapHoriz } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function FacultySwap() {
  return (
    <div>
      <PageHeader title="Faculty Swap" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdSwapHoriz} title="Faculty Swap" description="Faculty swap module is under development." />
      </div>
    </div>
  );
}
