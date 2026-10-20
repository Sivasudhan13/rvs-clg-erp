import React from 'react';
import { MdHowToReg } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function InternalExamAttendance() {
  return (
    <div>
      <PageHeader title="Internal Exam Attendance" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdHowToReg}
          title="Internal Exam Attendance"
          description="Internal exam attendance module is under development."
        />
      </div>
    </div>
  );
}
