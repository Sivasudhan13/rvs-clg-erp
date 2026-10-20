import React from 'react';
import { MdConfirmationNumber } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function HallTickets() {
  return (
    <div>
      <PageHeader title="Hall Tickets" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdConfirmationNumber}
          title="Hall Tickets"
          description="Hall ticket generation module is under development."
        />
      </div>
    </div>
  );
}
