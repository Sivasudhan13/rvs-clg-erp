import React from 'react';
import { MdPeople, MdDevices, MdPending, MdHistory } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';

const recentActivity = [
  { action: 'User Created', user: 'super_admin', module: 'User Management', timestamp: '2024-07-01 09:00' },
  { action: 'Role Assigned', user: 'admin', module: 'User Roles', timestamp: '2024-07-01 09:20' },
  { action: 'Profile Updated', user: 'faculty01', module: 'Profiles', timestamp: '2024-07-01 09:45' },
  { action: 'Section Created', user: 'admin', module: 'ERP Settings', timestamp: '2024-07-01 10:10' },
  { action: 'Credential Reset', user: 'admin', module: 'Login Credentials', timestamp: '2024-07-01 10:30' },
];

export default function ManagementDashboard() {
  return (
    <div>
      <PageHeader title="Management Dashboard" subtitle="User and system administration overview" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<MdPeople className="text-[#168447] text-xl" />} title="Total Users" value="0" />
        <StatCard icon={<MdDevices className="text-[#168447] text-xl" />} title="Active Sessions" value="0" />
        <StatCard icon={<MdPending className="text-[#168447] text-xl" />} title="Pending Actions" value="0" />
        <StatCard icon={<MdHistory className="text-[#168447] text-xl" />} title="Audit Events" value="0" />
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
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
    </div>
  );
}
