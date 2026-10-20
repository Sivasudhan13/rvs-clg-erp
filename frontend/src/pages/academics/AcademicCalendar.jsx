import React from 'react';
import { MdCalendarMonth } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AcademicCalendar() {
  return (
    <div>
      <PageHeader title="Academic Calendar" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdCalendarMonth} title="Academic Calendar" description="Academic calendar module is under development." />
      </div>
    </div>
  );
}
