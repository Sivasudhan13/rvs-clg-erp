import React from 'react';
import { MdCalendarViewWeek } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function Timetable() {
  return (
    <div>
      <PageHeader title="Time Table" />
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState icon={MdCalendarViewWeek} title="Time Table" description="Timetable management module is under development." />
      </div>
    </div>
  );
}
