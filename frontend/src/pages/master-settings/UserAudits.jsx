import React from 'react';
import { MdHistory } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function UserAudits() {
  return (
    <div>
      <PageHeader title="User Audits Dashboard" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdHistory}
          title="Audit Logs"
          description="User audit tracking module is under development."
        />
      </div>
    </div>
  );
}
