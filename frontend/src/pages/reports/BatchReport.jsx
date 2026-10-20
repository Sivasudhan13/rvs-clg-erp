import React from 'react';
import { MdGroup } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function BatchReport() {
  return (
    <div>
      <PageHeader title="Batch Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdGroup} title="Batch Report" description="Batch report module is under development." />
      </div>
    </div>
  );
}
