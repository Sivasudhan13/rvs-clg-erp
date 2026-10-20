import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { MdPeople, MdSchool, MdBusiness, MdHistory, MdPersonAdd, MdList } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import * as userService from '../../services/userService.js';
import * as departmentService from '../../services/departmentService.js';
import api from '../../services/api.js';

export default function ManagementDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [stats, setStats] = useState({
    totalUsers: 0,
    facultyCount: 0,
    studentCount: 0,
    deptCount: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        const [allUsers, facultyRes, studentRes, deptRes, auditRes] = await Promise.all([
          userService.getUsers({ limit: 1 }),
          userService.getUsers({ role: 'faculty', limit: 1 }),
          userService.getUsers({ role: 'student', limit: 1 }),
          departmentService.getDepartments({ limit: 1 }),
          api.get('/audit-logs', { params: { limit: 8 } }).then((r) => r.data),
        ]);

        if (!cancelled) {
          setStats({
            totalUsers: allUsers?.pagination?.total ?? 0,
            facultyCount: facultyRes?.pagination?.total ?? 0,
            studentCount: studentRes?.pagination?.total ?? 0,
            deptCount: deptRes?.pagination?.total ?? 0,
          });
          setRecentActivity(auditRes?.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, []);

  const statCards = [
    { icon: <MdPeople className="text-[#168447] text-xl" />, title: 'Total Users', value: stats.totalUsers },
    { icon: <MdSchool className="text-[#168447] text-xl" />, title: 'Faculty', value: stats.facultyCount },
    { icon: <MdBusiness className="text-[#168447] text-xl" />, title: 'Students', value: stats.studentCount },
    { icon: <MdHistory className="text-[#168447] text-xl" />, title: 'Departments', value: stats.deptCount },
  ];

  return (
    <div>
      <PageHeader title="Management Dashboard" subtitle="User and system administration overview" />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            icon={card.icon}
            title={card.title}
            value={loading ? <LoadingSpinner size="sm" /> : String(card.value)}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => navigate('/master-settings/create-staff')}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white
            rounded-lg hover:bg-[#116638] transition-colors"
        >
          <MdPersonAdd className="text-base" />
          Add User
        </button>
        <button
          onClick={() => navigate('/master-settings/users')}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-[#E2E8F0]
            text-[#243047] rounded-lg hover:bg-[#F5F7F8] transition-colors"
        >
          <MdList className="text-base" />
          View All Users
        </button>
        <button
          onClick={() => navigate('/master-settings/user-audits')}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-[#E2E8F0]
            text-[#243047] rounded-lg hover:bg-[#F5F7F8] transition-colors"
        >
          <MdHistory className="text-base" />
          View Audit Logs
        </button>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-semibold text-[#243047]">Recent Activity</h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="text-sm text-[#64748B] text-center py-8">No recent activity found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                  <th className="px-4 py-2.5 text-left">Action</th>
                  <th className="px-4 py-2.5 text-left">Performed By</th>
                  <th className="px-4 py-2.5 text-left">Entity</th>
                  <th className="px-4 py-2.5 text-left">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((row) => (
                  <tr
                    key={row._id}
                    className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors"
                  >
                    <td className="px-4 py-2.5 text-[#243047] font-medium">{row.action}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">
                      {row.performedBy
                        ? `${row.performedBy.firstName} ${row.performedBy.lastName}`
                        : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-[#64748B]">{row.entity ?? '—'}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">
                      {row.createdAt
                        ? dayjs(row.createdAt).format('DD MMM YYYY HH:mm')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
