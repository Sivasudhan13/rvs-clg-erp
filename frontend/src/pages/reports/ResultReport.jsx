import React from 'react';
import { MdLeaderboard } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function ResultReport() {
  return (
    <div>
      <PageHeader title="Results Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdLeaderboard} title="Results Report" description="Results report module is under development." />
      </div>
    </div>
  );
}
