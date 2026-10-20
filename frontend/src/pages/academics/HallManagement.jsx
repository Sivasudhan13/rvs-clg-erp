import React from 'react';
import { MdMeetingRoom } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function HallManagement() {
  return (
    <div>
      <PageHeader title="Hall Management" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdMeetingRoom}
          title="Hall Management"
          description="Hall management module is under development."
        />
      </div>
    </div>
  );
}
