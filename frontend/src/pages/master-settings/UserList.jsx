import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPersonAdd, MdEdit, MdVisibility } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const mockUsers = [
  { id: '1', name: 'Dr. Ramesh Kumar', email: 'ramesh.kumar@college.edu', role: 'Faculty', status: 'active' },
  { id: '2', name: 'Prof. Priya Nair', email: 'priya.nair@college.edu', role: 'HOD', status: 'active' },
  { id: '3', name: 'Mr. Admin User', email: 'admin@college.edu', role: 'Admin', status: 'active' },
  { id: '4', name: 'Ms. Anjali Singh', email: 'anjali.singh@college.edu', role: 'Faculty', status: 'inactive' },
  { id: '5', name: 'Super Admin', email: 'superadmin@college.edu', role: 'Super Admin', status: 'active' },
];

export default function UserList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = mockUsers.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Manage all ERP users"
        actions={
          <button
            onClick={() => navigate('/master-settings/create-staff')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white
              rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdPersonAdd className="text-base" />
            Add User
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email…" />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
        >
          {['All', 'Admin', 'HOD', 'Faculty', 'Student'].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#64748B]">
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map((user, i) => (
                  <tr key={user.id} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                    <td className="px-4 py-2.5 text-[#64748B]">{i + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-[#243047]">{user.name}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{user.email}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{user.role}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/master-settings/users/${user.id}`)}
                          className="p-1 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                          title="View"
                        >
                          <MdVisibility className="text-base" />
                        </button>
                        <button
                          onClick={() => navigate(`/master-settings/users/${user.id}/edit`)}
                          className="p-1 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                          title="Edit"
                        >
                          <MdEdit className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4">
        <Pagination
          pagination={{ total: mockUsers.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPrevPage: false }}
          onPageChange={() => {}}
        />
      </div>
    </div>
  );
}
