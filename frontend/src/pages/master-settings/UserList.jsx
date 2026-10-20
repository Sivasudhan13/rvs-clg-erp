import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPersonAdd, MdEdit, MdToggleOn, MdToggleOff, MdLockReset } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import * as userService from '../../services/userService.js';

const ROLES = ['', 'super_admin', 'admin', 'hod', 'faculty', 'student', 'staff'];

function AvatarCell({ user }) {
  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U';
  return (
    <div className="flex items-center gap-2.5">
      {user.profilePhoto ? (
        <img
          src={user.profilePhoto}
          alt={`${user.firstName} ${user.lastName}`}
          className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0] flex-shrink-0"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      )}
      <span className="text-[#243047] font-medium text-sm">
        {user.prefix ? `${user.prefix} ` : ''}
        {user.firstName} {user.lastName}
      </span>
    </div>
  );
}

export default function UserList() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 15;
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // Toggle status dialog
  const [toggleTarget, setToggleTarget] = useState(null);
  // Reset credentials dialog + modal
  const [resetTarget, setResetTarget] = useState(null);
  const [tempPassword, setTempPassword] = useState(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit, search: debouncedSearch };
      if (roleFilter) params.role = roleFilter;
      if (statusFilter !== '') params.isActive = statusFilter;
      const res = await userService.getUsers(params);
      setUsers(res.data ?? []);
      setTotal(res.pagination?.total ?? 0);
    } catch (err) {
      setError(err?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    try {
      await userService.toggleStatus(toggleTarget._id);
      toast.success(
        `${toggleTarget.firstName} ${toggleTarget.lastName} ${toggleTarget.isActive ? 'deactivated' : 'activated'}.`
      );
      setToggleTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err?.message || 'Failed to update status.');
      setToggleTarget(null);
    }
  };

  const handleResetCredentials = async () => {
    if (!resetTarget) return;
    try {
      const res = await userService.resetCredentials(resetTarget._id);
      setResetTarget(null);
      if (res.data?.tempPassword) {
        setTempPassword(res.data.tempPassword);
        setResetModalOpen(true);
      } else {
        toast.success('Credentials reset successfully. A temporary password has been sent to the user.');
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to reset credentials.');
      setResetTarget(null);
    }
  };

  const pagination = {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page < Math.ceil(total / limit),
    hasPrevPage: page > 1,
  };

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
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
        >
          <option value="">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="hod">HOD</option>
          <option value="faculty">Faculty</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Table */}
      {error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={MdPersonAdd}
          title="No users found"
          description="Try adjusting your filters or add a new user."
        />
      ) : (
        <>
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
                  {users.map((user, i) => (
                    <tr
                      key={user._id}
                      className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors"
                    >
                      <td className="px-4 py-2.5 text-[#64748B]">
                        {(page - 1) * limit + i + 1}
                      </td>
                      <td className="px-4 py-2.5">
                        <AvatarCell user={user} />
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">{user.email}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={user.role} />
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => navigate(`/master-settings/users/${user._id}/edit`)}
                            className="p-1.5 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                            title="Edit user"
                          >
                            <MdEdit className="text-base" />
                          </button>
                          <button
                            onClick={() => setToggleTarget(user)}
                            className="p-1.5 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                            title={user.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {user.isActive
                              ? <MdToggleOn className="text-xl text-[#168447]" />
                              : <MdToggleOff className="text-xl text-[#64748B]" />}
                          </button>
                          <button
                            onClick={() => setResetTarget(user)}
                            className="p-1.5 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                            title="Reset credentials"
                          >
                            <MdLockReset className="text-base" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </>
      )}

      {/* Toggle Status Confirm */}
      <ConfirmDialog
        isOpen={!!toggleTarget}
        title={toggleTarget?.isActive ? 'Deactivate User' : 'Activate User'}
        message={`Are you sure you want to ${toggleTarget?.isActive ? 'deactivate' : 'activate'} ${toggleTarget?.firstName} ${toggleTarget?.lastName}?`}
        variant={toggleTarget?.isActive ? 'danger' : 'info'}
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />

      {/* Reset Credentials Confirm */}
      <ConfirmDialog
        isOpen={!!resetTarget}
        title="Reset Credentials"
        message={`This will generate a temporary password for ${resetTarget?.firstName} ${resetTarget?.lastName}. Continue?`}
        variant="warning"
        confirmLabel="Reset"
        onConfirm={handleResetCredentials}
        onCancel={() => setResetTarget(null)}
      />

      {/* Temp Password Modal */}
      <Modal
        isOpen={resetModalOpen}
        onClose={() => { setResetModalOpen(false); setTempPassword(null); }}
        title="Temporary Password Generated"
        size="sm"
      >
        <p className="text-sm text-[#64748B] mb-3">
          Share this temporary password with the user. It will expire after first login.
        </p>
        <div className="bg-[#F5F7F8] border border-[#E2E8F0] rounded-lg p-3 font-mono text-base font-bold text-[#243047] text-center tracking-widest mb-4">
          {tempPassword}
        </div>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(tempPassword ?? '');
            toast.success('Copied to clipboard!');
          }}
          className="w-full py-2 text-sm font-medium bg-[#168447] text-white rounded-lg
            hover:bg-[#116638] transition-colors"
        >
          Copy to Clipboard
        </button>
      </Modal>
    </div>
  );
}
