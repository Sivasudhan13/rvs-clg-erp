import React from 'react';
import { MdGroup } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Batches() {
  return (
    <div>
      <PageHeader title="Batches" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdGroup} title="Batches" description="Batch management module is under development." />
      </div>
    </div>
  );
}
