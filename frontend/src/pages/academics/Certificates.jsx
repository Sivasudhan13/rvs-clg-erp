import React, { useEffect, useState } from 'react';
import { MdAdd, MdCheck, MdClose, MdVerified } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';

const CERT_TYPES = [
  'Bonafide',
  'Study',
  'Conduct',
  'Course Completion',
  'Character',
  'No-Dues',
  'Transfer',
];

export default function Certificates() {
  const { user } = useAuth();
  const canApprove = [
    'super_admin',
    'admin',
    'principal',
    'vice_principal',
    'coe_admin',
    'hod',
  ].includes(user?.role);

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('Bonafide');
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');

  const loadCerts = async () => {
    setLoading(true);
    try {
      const res = await portalService.getCertificates();
      setCertificates(res?.data?.certificates || []);
    } catch (err) {
      setError(err?.message || 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCerts();
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await portalService.requestCertificate({ type, purpose });
      setPurpose('');
      setShowForm(false);
      await loadCerts();
    } catch (err) {
      setError(err?.message || 'Failed to submit certificate request');
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await portalService.updateCertificateStatus(id, { status });
      await loadCerts();
    } catch (err) {
      setError(err?.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdVerified className="text-[#168447]" />
            <span>Certificate Management</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Bonafide, Study, Conduct, Course Completion, No-Dues & Transfer Certificates
          </p>
        </div>
        {user?.role === 'student' && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdAdd className="text-lg" />
            <span>{showForm ? 'Close' : 'Request Certificate'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleRequest}
          className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-[#243047]">New Certificate Request</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">
                Certificate Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
              >
                {CERT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t} Certificate
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#243047] mb-1">Purpose</label>
              <input
                type="text"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. Education loan / Passport / Scholarship"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
            >
              Submit Request
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading certificates...</div>
        ) : certificates.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No certificate requests found.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                <th className="p-3">Cert No.</th>
                <th className="p-3">Student</th>
                <th className="p-3">Type</th>
                <th className="p-3">Purpose</th>
                <th className="p-3">Status</th>
                {canApprove && <th className="p-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {certificates.map((c) => (
                <tr key={c._id}>
                  <td className="p-3 text-xs font-mono text-[#475569]">
                    {c.certificateNumber || '—'}
                  </td>
                  <td className="p-3 text-xs font-medium text-[#1E293B]">
                    {c.student?.user
                      ? `${c.student.user.firstName} ${c.student.user.lastName}`
                      : 'Student'}
                  </td>
                  <td className="p-3 text-xs text-[#243047] font-medium">{c.type}</td>
                  <td className="p-3 text-xs text-[#64748B]">{c.purpose || '—'}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                        c.status === 'issued' || c.status === 'approved'
                          ? 'bg-emerald-50 text-[#168447]'
                          : c.status === 'rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  {canApprove && (
                    <td className="p-3 text-right space-x-1">
                      {c.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatus(c._id, 'issued')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#168447] text-white text-xs"
                          >
                            <MdCheck /> Issue
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatus(c._id, 'rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 text-red-700 text-xs"
                          >
                            <MdClose /> Reject
                          </button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
