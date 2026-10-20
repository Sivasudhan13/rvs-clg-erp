import React from 'react';
import { MdMoveUp } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function StudentPromotion() {
  return (
    <div>
      <PageHeader title="Student Promotion" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdMoveUp} title="Student Promotion" description="Student promotion module is under development." />
      </div>
    </div>
  );
}
