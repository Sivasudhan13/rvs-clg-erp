import React from 'react';
import { MdPeople, MdPerson, MdFactCheck, MdBook } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { MdDownload } from 'react-icons/md';

export default function ReportsDashboard() {
  return (
    <div>
      <PageHeader title="Reports" subtitle="Download and view ERP reports" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<MdPeople className="text-[#168447] text-xl" />} title="Student Reports" value="0" />
        <StatCard icon={<MdPerson className="text-[#168447] text-xl" />} title="Faculty Reports" value="0" />
        <StatCard icon={<MdFactCheck className="text-[#168447] text-xl" />} title="Attendance Reports" value="0" />
        <StatCard icon={<MdBook className="text-[#168447] text-xl" />} title="Course Reports" value="0" />
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <EmptyState
          icon={MdDownload}
          title="Reports"
          description="Select a report category from the navigation to download or view reports."
        />
      </div>
    </div>
  );
}
