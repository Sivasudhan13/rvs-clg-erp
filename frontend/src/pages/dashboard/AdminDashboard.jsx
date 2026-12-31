import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPeople, MdPerson, MdBook, MdPeopleAlt } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import api from '../../services/api.js';

const fallbackActivity = [
  { action: 'User Created', user: 'Admin', module: 'User Management', timestamp: 'Today 09:00' },
  { action: 'Profile Updated', user: 'Dr. Ramesh Kumar', module: 'Faculty', timestamp: 'Today 09:15' },
  { action: 'Batch Added', user: 'Admin', module: 'Academics', timestamp: 'Today 09:30' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0, users: 0 });
  const [activity, setActivity] = useState(fallbackActivity);

  useEffect(() => {
    Promise.all([
      api.get('/academics/students?limit=1').then((r) => r.data?.pagination?.total ?? (r.data?.data?.length || 0)).catch(() => 0),
      api.get('/academics/faculty?limit=1').then((r) => r.data?.pagination?.total ?? (r.data?.data?.length || 0)).catch(() => 0),
      api.get('/academics/courses?limit=1').then((r) => r.data?.pagination?.total ?? (r.data?.data?.length || 0)).catch(() => 0),
      api.get('/users?limit=1').then((r) => r.data?.pagination?.total ?? (r.data?.data?.length || 0)).catch(() => 0),
      api.get('/audit-logs?limit=5').then((r) => r.data?.data || []).catch(() => []),
    ]).then(([students, faculty, courses, users, logs]) => {
      setStats({ students, faculty, courses, users });
      if (Array.isArray(logs) && logs.length > 0) {
        setActivity(
          logs.map((l) => ({
            action: l.action,
            user: l.performedBy ? `${l.performedBy.firstName || ''} ${l.performedBy.lastName || ''}`.trim() || l.performedBy.email : 'Admin',
            module: l.entity || 'System',
            timestamp: l.createdAt ? new Date(l.createdAt).toLocaleString() : 'Recent',
          }))
        );
      }
    });
  }, []);

  return (
    <div>
      <PageHeader title="Management Dashboard" subtitle="Overview of all ERP activities" />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<MdPeople className="text-[#168447] text-xl" />} title="Total Students" value={String(stats.students)} subtitle="Across all batches" />
        <StatCard icon={<MdPerson className="text-[#168447] text-xl" />} title="Total Faculty" value={String(stats.faculty)} subtitle="Active faculty members" />
        <StatCard icon={<MdBook className="text-[#168447] text-xl" />} title="Total Courses" value={String(stats.courses)} subtitle="All programs" />
        <StatCard icon={<MdPeopleAlt className="text-[#168447] text-xl" />} title="Active Users" value={String(stats.users)} subtitle="Registered ERP accounts" />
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
              {activity.map((row, i) => (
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
            onClick={() => navigate('/academics/students?action=add')}
            className="px-4 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            Add Student
          </button>
          <button
            onClick={() => navigate('/master-settings/create-staff?role=faculty')}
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
