import React, { useEffect, useState } from 'react';
import { MdAdd, MdCheckCircle, MdHowToReg, MdVerified } from 'react-icons/md';
import api from '../../services/api.js';

const QUOTAS = ['TNEA Government', 'Management', 'NRI', 'Lateral Entry'];
const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];

export default function AdmissionManagement() {
  const [applications, setApplications] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    fatherName: '',
    parentPhone: '',
    community: 'BC',
    quota: 'TNEA Government',
    preferredDepartment: '',
    targetBatch: '',
    mathsMarks: '',
    physicsMarks: '',
    chemistryMarks: '',
    hscTotalMarks: '',
    address: '',
    status: 'submitted',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [appRes, deptRes, batchRes] = await Promise.all([
        api.get('/admissions', { params: filterStatus ? { status: filterStatus } : {} }),
        api.get('/departments'),
        api.get('/batches'),
      ]);
      setApplications(appRes?.data?.data?.applications || []);
      const depts = Array.isArray(deptRes?.data?.data) ? deptRes.data.data : [];
      const bat = Array.isArray(batchRes?.data?.data) ? batchRes.data.data : [];
      setDepartments(depts);
      setBatches(bat);
      if (depts[0] && !form.preferredDepartment) {
        setForm((p) => ({
          ...p,
          preferredDepartment: depts[0]._id,
          targetBatch: bat[0]?._id || '',
        }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load admissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const liveCutoff = (
    Number(form.mathsMarks || 0) +
    (Number(form.physicsMarks || 0) + Number(form.chemistryMarks || 0)) / 2
  ).toFixed(2);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/admissions', form);
      setShowForm(false);
      setForm((p) => ({
        ...p,
        applicantName: '',
        email: '',
        phone: '',
        fatherName: '',
        parentPhone: '',
        mathsMarks: '',
        physicsMarks: '',
        chemistryMarks: '',
        hscTotalMarks: '',
      }));
      setMsg('Admission application recorded.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to create application');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    setError('');
    setMsg('');
    try {
      await api.patch(`/admissions/${id}`, { status });
      setMsg(`Application marked as ${status}.`);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to update status');
    }
  };

  const handleConfirmEnroll = async (id) => {
    setError('');
    setMsg('');
    try {
      const res = await api.post(`/admissions/${id}/confirm`, {});
      setMsg(res?.data?.message || 'Student enrolled & Fee Ledger created!');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to confirm admission');
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => ['enquiry', 'submitted', 'under_verification'].includes(a.status)).length,
    approved: applications.filter((a) => a.status === 'approved').length,
    confirmed: applications.filter((a) => a.status === 'confirmed').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdHowToReg className="text-[#168447]" />
            <span>Admission Management Portal</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Enquiries, TNEA Cutoff Calculation, Document Verification & 1-Click Student Enrollment
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-xs font-medium rounded-lg"
        >
          <MdAdd className="text-base" />
          <span>{showForm ? 'Close Form' : 'New Admission / Enquiry'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Total Applications</div>
          <div className="text-2xl font-bold text-[#1E293B] mt-1">{stats.total}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Under Verification</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Approved (Ready)</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{stats.approved}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Confirmed & Enrolled</div>
          <div className="text-2xl font-bold text-[#168447] mt-1">{stats.confirmed}</div>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#243047]">Applicant & Academic Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Applicant Name *</label>
              <input type="text" required value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Phone *</label>
              <input type="text" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Father / Guardian Name</label>
              <input type="text" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Preferred Department *</label>
              <select required value={form.preferredDepartment} onChange={(e) => setForm({ ...form, preferredDepartment: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.code} - {d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Target Batch</label>
              <select value={form.targetBatch} onChange={(e) => setForm({ ...form, targetBatch: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
                {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Quota</label>
              <select value={form.quota} onChange={(e) => setForm({ ...form, quota: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
                {QUOTAS.map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Community</label>
              <select value={form.community} onChange={(e) => setForm({ ...form, community: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
                {COMMUNITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Maths (/100)</label>
              <input type="number" max={100} min={0} value={form.mathsMarks} onChange={(e) => setForm({ ...form, mathsMarks: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Physics (/100)</label>
              <input type="number" max={100} min={0} value={form.physicsMarks} onChange={(e) => setForm({ ...form, physicsMarks: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Chemistry (/100)</label>
              <input type="number" max={100} min={0} value={form.chemistryMarks} onChange={(e) => setForm({ ...form, chemistryMarks: e.target.value })} className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
            </div>
            <div className="flex items-end">
              <div className="w-full px-3 py-2 rounded-lg bg-[#EDF5F0] border border-[#168447]/30 text-xs font-semibold text-[#168447]">
                TNEA Cutoff: {liveCutoff} / 200
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg">
              Save Application
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {['', 'enquiry', 'submitted', 'under_verification', 'approved', 'confirmed', 'rejected'].map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
              filterStatus === st ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0] text-[#475569]'
            }`}
          >
            {st ? st.replace('_', ' ') : 'All Applications'}
          </button>
        ))}
      </div>

      {/* Applications Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">No admission applications found.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">App / Adm No</th>
                <th className="p-3">Applicant</th>
                <th className="p-3">Dept & Quota</th>
                <th className="p-3">TNEA Cutoff</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Workflow Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {applications.map((a) => (
                <tr key={a._id}>
                  <td className="p-3 font-mono text-[#475569]">
                    <div>{a.applicationNumber}</div>
                    {a.admissionNumber && <div className="text-[10px] text-[#168447] font-semibold">{a.admissionNumber}</div>}
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-[#1E293B]">{a.applicantName}</div>
                    <div className="text-[11px] text-[#64748B]">{a.email} · {a.phone}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-medium text-[#168447]">{a.preferredDepartment?.code}</div>
                    <div className="text-[11px] text-[#64748B]">{a.quota} ({a.community})</div>
                  </td>
                  <td className="p-3 font-semibold text-[#1E293B]">{a.tneaCutoff || 0} / 200</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                      a.status === 'confirmed' ? 'bg-emerald-50 text-[#168447]' :
                      a.status === 'approved' ? 'bg-blue-50 text-blue-700' :
                      a.status === 'rejected' ? 'bg-red-50 text-red-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {a.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1">
                    {['enquiry', 'submitted', 'under_verification'].includes(a.status) && (
                      <button type="button" onClick={() => handleStatusUpdate(a._id, 'approved')} className="px-2.5 py-1 bg-blue-600 text-white rounded">
                        <MdVerified className="inline mr-0.5" /> Approve
                      </button>
                    )}
                    {a.status !== 'confirmed' && a.status !== 'rejected' && (
                      <button type="button" onClick={() => handleConfirmEnroll(a._id)} className="px-2.5 py-1 bg-[#168447] text-white rounded">
                        <MdCheckCircle className="inline mr-0.5" /> Confirm & Enroll
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
