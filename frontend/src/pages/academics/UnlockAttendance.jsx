import React from 'react';
import { MdLockOpen } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function UnlockAttendance() {
  return (
    <div>
      <PageHeader title="Unlock Attendance" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdLockOpen} title="Unlock Attendance" description="Unlock attendance module is under development." />
      </div>
    </div>
  );
}
