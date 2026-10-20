import React from 'react';
import { MdLeaderboard } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Results() {
  return (
    <div>
      <PageHeader title="Results" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdLeaderboard}
          title="Results"
          description="Results management module is under development."
        />
      </div>
    </div>
  );
}
