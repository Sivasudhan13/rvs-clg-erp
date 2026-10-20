import React, { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import { MdLockReset, MdKey } from 'react-icons/md';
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

function AvatarCell({ user }) {
  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U';
  return (
    <div className="flex items-center gap-2.5">
      {user.profilePhoto ? (
        <img
          src={user.profilePhoto}
          alt={`${user.firstName} ${user.lastName}`}
          className="w-7 h-7 rounded-full object-cover border border-[#E2E8F0] flex-shrink-0"
        />
      ) : (
        <div className="w-7 h-7 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">{initials}</span>
        </div>
      )}
      <span className="text-[#243047] text-sm">
        {user.prefix ? `${user.prefix} ` : ''}
        {user.firstName} {user.lastName}
      </span>
    </div>
  );
}

export default function LoginCredentials() {
  const { toast } = useToast();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 15;
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [resetTarget, setResetTarget] = useState(null);
  const [tempPassword, setTempPassword] = useState(null);
  const [tempPasswordModal, setTempPasswordModal] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userService.getUsers({ page, limit, search: debouncedSearch });
      setUsers(res.data ?? []);
      setTotal(res.pagination?.total ?? 0);
    } catch (err) {
      setError(err?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleResetCredentials = async () => {
    if (!resetTarget) return;
    try {
      const res = await userService.resetCredentials(resetTarget._id);
      setResetTarget(null);
      if (res.data?.tempPassword) {
        setTempPassword(res.data.tempPassword);
        setTempPasswordModal(true);
      } else {
        toast.success('Credentials reset. Temporary password sent to user.');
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
        title="Login Credentials"
        subtitle="Manage user login access and passwords"
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email…" />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={MdKey}
          title="No users found"
          description="Try adjusting your search."
        />
      ) : (
        <>
          <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                    <th className="px-4 py-2.5 text-left">User</th>
                    <th className="px-4 py-2.5 text-left">Email</th>
                    <th className="px-4 py-2.5 text-left">Role</th>
                    <th className="px-4 py-2.5 text-left">Last Login</th>
                    <th className="px-4 py-2.5 text-left">Status</th>
                    <th className="px-4 py-2.5 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors"
                    >
                      <td className="px-4 py-2.5">
                        <AvatarCell user={user} />
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">{user.email}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={user.role} />
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">
                        {user.lastLogin
                          ? dayjs(user.lastLogin).format('DD MMM YYYY HH:mm')
                          : '—'}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-2.5">
                        <button
                          onClick={() => setResetTarget(user)}
                          className="flex items-center gap-1 p-1.5 text-[#64748B] hover:text-[#168447] rounded transition-colors text-xs"
                          title="Reset password"
                        >
                          <MdLockReset className="text-base" />
                          Reset
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Reset Confirm */}
      <ConfirmDialog
        isOpen={!!resetTarget}
        title="Reset Password"
        message={`Generate a temporary password for ${resetTarget?.firstName} ${resetTarget?.lastName}?`}
        variant="warning"
        confirmLabel="Reset"
        onConfirm={handleResetCredentials}
        onCancel={() => setResetTarget(null)}
      />

      {/* Temp Password Modal */}
      <Modal
        isOpen={tempPasswordModal}
        onClose={() => { setTempPasswordModal(false); setTempPassword(null); }}
        title="Temporary Password"
        size="sm"
      >
        <p className="text-sm text-[#64748B] mb-3">
          Share this temporary password with the user. It expires after first login.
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
