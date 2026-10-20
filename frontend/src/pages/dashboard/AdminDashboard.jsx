import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPeople, MdPerson, MdBook, MdPeopleAlt } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';

const recentActivity = [
  { action: 'User Created', user: 'Admin', module: 'User Management', timestamp: '2024-07-01 09:00' },
  { action: 'Profile Updated', user: 'Dr. Ramesh Kumar', module: 'Faculty', timestamp: '2024-07-01 09:15' },
  { action: 'Batch Added', user: 'Admin', module: 'Academics', timestamp: '2024-07-01 09:30' },
  { action: 'Course Assigned', user: 'HOD - CSE', module: 'Academics', timestamp: '2024-07-01 10:00' },
  { action: 'Attendance Locked', user: 'Dr. Priya Nair', module: 'Attendance', timestamp: '2024-07-01 10:45' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader title="Management Dashboard" subtitle="Overview of all ERP activities" />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<MdPeople className="text-[#168447] text-xl" />} title="Total Students" value="0" subtitle="Across all batches" />
        <StatCard icon={<MdPerson className="text-[#168447] text-xl" />} title="Total Faculty" value="0" subtitle="Active faculty members" />
        <StatCard icon={<MdBook className="text-[#168447] text-xl" />} title="Total Courses" value="0" subtitle="All programs" />
        <StatCard icon={<MdPeopleAlt className="text-[#168447] text-xl" />} title="Active Users" value="0" subtitle="Logged in this week" />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm mb-6">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-semibold text-[#243047]">Recent Activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-2.5 text-left">Action</th>
                <th className="px-4 py-2.5 text-left">User</th>
                <th className="px-4 py-2.5 text-left">Module</th>
                <th className="px-4 py-2.5 text-left">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((row, i) => (
                <tr key={i} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                  <td className="px-4 py-2.5 text-[#243047]">{row.action}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{row.user}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{row.module}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{row.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-4">
        <h2 className="text-sm font-semibold text-[#243047] mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/academics/students')}
            className="px-4 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            Add Student
          </button>
          <button
            onClick={() => navigate('/master-settings/create-staff')}
            className="px-4 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            Add Faculty
          </button>
          <button
            onClick={() => navigate('/reports')}
            className="px-4 py-2 text-sm font-medium border border-[#168447] text-[#168447] rounded-lg hover:bg-[#168447]/5 transition-colors"
          >
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
}
