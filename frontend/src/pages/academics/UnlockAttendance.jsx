import React, { useEffect, useState } from 'react';
import { MdAdd, MdCheck, MdClose, MdLockOpen } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function UnlockAttendance() {
  const { user } = useAuth();
  const canApprove = ['super_admin', 'admin', 'hod'].includes(user?.role);

  const [revisions, setRevisions] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [attendanceId, setAttendanceId] = useState('');
  const [reason, setReason] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/attendance-revisions').then((r) => r.data?.data?.revisions || []).catch(() => []),
      api.get('/academics/attendance?limit=50').then((r) => r.data?.data || []).catch(() => []),
    ])
      .then(([revs, atts]) => {
        setRevisions(revs);
        const attList = Array.isArray(atts) ? atts : [];
        setAttendances(attList);
        if (attList[0] && !attendanceId) setAttendanceId(attList[0]._id);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!attendanceId || !reason) return;
    await api.post('/attendance-revisions', { attendanceId, reason });
    setReason('');
    setShowForm(false);
    setMsg('Attendance unlock request submitted.');
    loadData();
  };

  const handleReview = async (id, status) => {
    await api.patch(`/attendance-revisions/${id}`, { status });
    setMsg(`Request ${status}.`);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdLockOpen className="text-[#168447]" />
            <span>Unlock Attendance Requests</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Faculty can request attendance unlock; HOD/Admin can approve or reject
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg"
        >
          <MdAdd className="text-base" />
          <span>{showForm ? 'Close' : 'Request Unlock'}</span>
        </button>
      </div>

      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">
          {msg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleRequest}
          className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Attendance Session</label>
            <select
              value={attendanceId}
              onChange={(e) => setAttendanceId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              {attendances.map((a) => (
                <option key={a._id} value={a._id}>
                  {new Date(a.date).toLocaleDateString()} · P{a.period} · {a.course?.code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Reason</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Student brought late OD letter"
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={!attendanceId}
            className="px-4 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg"
          >
            Submit Request
          </button>
        </form>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading requests...</div>
        ) : revisions.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No attendance unlock requests pending.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Requested By</th>
                <th className="p-3">Course / Batch</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Status</th>
                {canApprove && <th className="p-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {revisions.map((r) => (
                <tr key={r._id}>
                  <td className="p-3 font-medium text-[#1E293B]">
                    {r.revisedBy?.firstName} {r.revisedBy?.lastName}
                  </td>
                  <td className="p-3 text-[#475569]">
                    {r.attendance?.course?.code} · {r.attendance?.batch?.name}
                  </td>
                  <td className="p-3 text-[#64748B]">{r.reason}</td>
                  <td className="p-3 capitalize">{r.status}</td>
                  {canApprove && (
                    <td className="p-3 text-right space-x-1">
                      {r.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReview(r._id, 'approved')}
                            className="px-2 py-1 bg-[#168447] text-white rounded"
                          >
                            <MdCheck className="inline" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReview(r._id, 'rejected')}
                            className="px-2 py-1 bg-red-50 text-red-700 rounded"
                          >
                            <MdClose className="inline" /> Reject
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
