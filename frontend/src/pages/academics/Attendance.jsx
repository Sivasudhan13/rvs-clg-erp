import React from 'react';
import { MdFactCheck } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Attendance() {
  return (
    <div>
      <PageHeader title="All Day Attendance" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdFactCheck} title="All Day Attendance" description="Attendance management module is under development." />
      </div>
    </div>
  );
}
