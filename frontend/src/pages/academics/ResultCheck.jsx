import React from 'react';
import { MdChecklist } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function ResultCheck() {
  return (
    <div>
      <PageHeader title="Result Check" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdChecklist}
          title="Result Check"
          description="Result check module is under development."
        />
      </div>
    </div>
  );
}
