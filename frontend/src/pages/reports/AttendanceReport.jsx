import React from 'react';
import { MdFactCheck } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AttendanceReport() {
  return (
    <div>
      <PageHeader title="Attendance Report" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdFactCheck} title="Attendance Report" description="Attendance report module is under development." />
      </div>
    </div>
  );
}
