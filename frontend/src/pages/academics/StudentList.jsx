import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MdPersonAdd, MdClose } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import api from '../../services/api.js';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  rollNumber: '',
  batch: '',
  admissionNumber: '',
  guardianName: '',
  guardianPhone: '',
  bloodGroup: '',
  status: 'active',
};

export default function StudentList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showModal, setShowModal] = useState(searchParams.get('action') === 'add');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [stuRes, batRes] = await Promise.all([
        api.get('/academics/students?limit=100').catch(() => ({ data: { data: [] } })),
        api.get('/batches?limit=100').catch(() => ({ data: { data: [] } })),
      ]);
      const sList = Array.isArray(stuRes.data?.data) ? stuRes.data.data : [];
      const bPayload = batRes.data?.data;
      const bList = Array.isArray(bPayload) ? bPayload : bPayload?.batches || [];
      setStudents(sList);
      setBatches(bList);
      if (bList.length > 0 && !form.batch) {
        setForm((prev) => ({ ...prev, batch: bList[0]._id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openModal = () => {
    setFormError('');
    setForm((prev) => ({
      ...initialForm,
      batch: batches[0]?._id || prev.batch || '',
    }));
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    if (searchParams.get('action') === 'add') {
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.rollNumber.trim() || !form.batch) {
      setFormError('First name, Last name, Email, Roll Number, and Batch are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/academics/students', {
        ...form,
        password: form.password.trim() || 'Student@123',
      });
      toast.success('Student added successfully.');
      closeModal();
      await loadData();
    } catch (err) {
      const msg = err?.message || 'Failed to add student.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = students.filter((s) => {
    const fullName = `${s.user?.firstName || ''} ${s.user?.lastName || ''}`.trim().toLowerCase();
    const matchSearch =
      fullName.includes(search.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.studentId || '').toLowerCase().includes(search.toLowerCase());
    const matchBatch = batchFilter === 'All' || s.batch?._id === batchFilter;
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchSearch && matchBatch && matchStatus;
  });

  return (
    <div>
      <PageHeader
        title="Student List"
        actions={
          <button
            type="button"
            onClick={openModal}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdPersonAdd className="text-base" />
            Add Student
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, roll no, or ID…" />
        </div>
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          aria-label="Batch"
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047] focus:outline-none focus:ring-2 focus:ring-[#168447]/30"
        >
          <option value="All">All Batches</option>
          {batches.map((b) => (
            <option key={b._id} value={b._id}>{b.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Status"
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047] focus:outline-none focus:ring-2 focus:ring-[#168447]/30"
        >
          <option value="All">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
          <option value="dropped">Dropped</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-3 text-left">Roll Number</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Batch</th>
                <th className="px-4 py-3 text-left">Program</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-[#64748B]">Loading students...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-[#64748B]">No students found. Click Add Student to create one.</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s._id} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{s.rollNumber}</td>
                    <td className="px-4 py-2.5 font-medium text-[#243047]">
                      {s.user ? `${s.user.firstName} ${s.user.lastName}` : s.studentId}
                    </td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.user?.email || '—'}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.batch?.name || '—'}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.batch?.program?.code || s.batch?.program?.name || '—'}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={s.status || 'active'} /></td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/academics/students/${s._id}`)}
                        className="text-xs text-[#168447] hover:underline font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        pagination={{ total: filtered.length, page: 1, limit: 100, totalPages: 1, hasNextPage: false, hasPrevPage: false }}
        onPageChange={() => {}}
      />

      {/* Add Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-base font-bold text-[#1E293B]">Add New Student</h2>
              <button type="button" onClick={closeModal} className="text-[#64748B] hover:text-[#1E293B]">
                <MdClose className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="p-5 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    placeholder="Arun"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    placeholder="Kumar"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="student@rvscet.ac.in"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Login Password (default: Student@123)</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Student@123"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">University Roll / Register No *</label>
                  <input
                    type="text"
                    required
                    value={form.rollNumber}
                    onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                    placeholder="712823104015"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Batch *</label>
                  <select
                    required
                    value={form.batch}
                    onChange={(e) => setForm({ ...form, batch: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value="">Select Batch</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Admission Number (optional)</label>
                  <input
                    type="text"
                    value={form.admissionNumber}
                    onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                    placeholder="Auto-generated if blank"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Blood Group</label>
                  <input
                    type="text"
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                    placeholder="O+"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    placeholder="Parent / Guardian"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Guardian Phone</label>
                  <input
                    type="text"
                    value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-[#64748B] bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#168447] rounded-lg hover:bg-[#116638] disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
