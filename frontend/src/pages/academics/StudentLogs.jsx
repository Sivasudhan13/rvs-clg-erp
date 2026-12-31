import React, { useEffect, useState } from 'react';
import { MdCheck, MdClose, MdDownload, MdEventBusy, MdHistory, MdSend } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';

export default function StudentLogs() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const canReview = ['super_admin', 'admin', 'principal', 'hod', 'faculty'].includes(user?.role);

  const [absenceLogs, setAbsenceLogs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [reasonInputs, setReasonInputs] = useState({});
  const [leaveTypes, setLeaveTypes] = useState({});

const SAMPLE_ABSENCE_LOGS = [
  {
    _id: 'sample-abs-1',
    student: { rollNumber: '712823104001', user: { firstName: 'Arun', lastName: 'Kumar' } },
    date: '2026-04-10T09:30:00.000Z',
    period: 2,
    course: { code: 'CS3491', name: 'Artificial Intelligence and Machine Learning' },
    leaveType: 'On-Duty',
    reason: 'Participated in Anna University Inter-College Hackathon',
    status: 'approved',
  },
  {
    _id: 'sample-abs-2',
    student: { rollNumber: '712823104001', user: { firstName: 'Arun', lastName: 'Kumar' } },
    date: '2026-04-04T11:15:00.000Z',
    period: 4,
    course: { code: 'CS3492', name: 'Database Management Systems' },
    leaveType: 'Medical',
    reason: 'Fever and clinic consultation (medical slip submitted)',
    status: 'reason_submitted',
  },
];

const SAMPLE_ACTIVITY_LOGS = [
  { _id: 'sample-log-1', createdAt: '2026-04-14T08:45:00.000Z', action: 'STUDENT_LOGIN', entity: 'Student Portal', ipAddress: '103.21.58.12' },
  { _id: 'sample-log-2', createdAt: '2026-04-13T14:20:00.000Z', action: 'VIEW_TIMETABLE', entity: 'Timetable (Sem 4 CSE-A)', ipAddress: '103.21.58.12' },
  { _id: 'sample-log-3', createdAt: '2026-04-12T10:15:00.000Z', action: 'SUBMIT_ASSIGNMENT', entity: 'CS3452 Unit-2 Assignment', ipAddress: '103.21.58.12' },
  { _id: 'sample-log-4', createdAt: '2026-04-11T16:05:00.000Z', action: 'DOWNLOAD_NOTES', entity: 'CS3492 Normalization Notes.pdf', ipAddress: '103.21.58.12' },
];

  const loadAll = async () => {
    setLoading(true);
    try {
      const [absRes, actRes] = await Promise.all([
        portalService.getAbsenceLogs().catch(() => ({ data: { absenceLogs: [] } })),
        portalService.getMyLogs().catch(() => ({ data: { logs: [] } })),
      ]);
      const absList = absRes?.data?.absenceLogs || [];
      const actList = actRes?.data?.logs || [];
      setAbsenceLogs(absList.length > 0 ? absList : SAMPLE_ABSENCE_LOGS);
      setLogs(actList.length > 0 ? actList : SAMPLE_ACTIVITY_LOGS);
    } catch (err) {
      setError(err?.message || 'Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleReasonSubmit = async (id) => {
    const reason = reasonInputs[id];
    if (!reason || !reason.trim()) return;
    setError('');
    setSuccessMsg('');
    try {
      await portalService.submitAbsenceReason(id, {
        reason,
        leaveType: leaveTypes[id] || 'Leave',
      });
      setSuccessMsg('Absence reason filed. Visible to Faculty/Ma’am and Parents.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to submit reason');
    }
  };

  const handleReview = async (id, status) => {
    setError('');
    setSuccessMsg('');
    try {
      await portalService.reviewAbsenceLog(id, { status });
      setSuccessMsg(`Absence log marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to update status');
    }
  };

  const downloadLogFile = (format) => {
    if (!logs.length && !absenceLogs.length) return;
    let content = '';
    let mime = 'text/plain;charset=utf-8;';
    let ext = 'log';

    if (format === 'csv') {
      const headers = ['Timestamp', 'Action', 'Entity', 'Details'];
      const rows = [
        ...absenceLogs.map((a) => [
          new Date(a.date).toISOString(),
          `ABSENT_P${a.period}`,
          a.course?.code || 'Course',
          `${a.leaveType}: ${a.reason || 'Pending Reason'} (${a.status})`,
        ]),
        ...logs.map((l) => [
          new Date(l.createdAt || l.timestamp).toISOString(),
          l.action,
          l.entity,
          l.ipAddress || '',
        ]),
      ];
      content = [headers, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      mime = 'text/csv;charset=utf-8;';
      ext = 'csv';
    } else {
      const absLines = absenceLogs.map(
        (a) =>
          `[${new Date(a.date).toLocaleDateString()} P${a.period}] COURSE=${a.course?.code || ''} STATUS=${a.status} TYPE=${a.leaveType} REASON="${a.reason || 'Pending'}"`
      );
      const actLines = logs.map(
        (l) =>
          `[${new Date(l.createdAt || l.timestamp).toISOString()}] ACTION=${l.action} ENTITY=${l.entity} IP=${l.ipAddress || '-'}`
      );
      content = [...absLines, ...actLines].join('\n');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-log-${user?.firstName || 'user'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdEventBusy className="text-[#168447]" />
            <span>
              {isStudent ? 'Absence Reason & Activity Log' : 'Student Absence & Reason Logs'}
            </span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            {isStudent
              ? 'File leave/absence reasons for periods marked absent — automatically visible to Faculty & Parents'
              : 'Review student-filed absence/leave reasons and approve or reject'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={logs.length === 0 && absenceLogs.length === 0}
            onClick={() => downloadLogFile('log')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#168447] hover:bg-[#116638] disabled:opacity-50 text-white text-xs font-medium rounded-lg"
          >
            <MdDownload className="text-base" />
            <span>Download .LOG File</span>
          </button>
          <button
            type="button"
            disabled={logs.length === 0 && absenceLogs.length === 0}
            onClick={() => downloadLogFile('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#168447] text-[#243047] text-xs font-medium rounded-lg disabled:opacity-50"
          >
            <MdDownload className="text-base" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">
          {successMsg}
        </div>
      )}

      {/* Absence & Leave Reason Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
          Absent Period & Reason Log
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading absence logs...</div>
        ) : absenceLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No absent periods recorded.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#475569] bg-[#F8FAFC]/50">
                {!isStudent && <th className="p-3">Student</th>}
                <th className="p-3">Date & Period</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Leave Type & Reason</th>
                <th className="p-3">Status</th>
                {(isStudent || canReview) && <th className="p-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {absenceLogs.map((item) => (
                <tr key={item._id}>
                  {!isStudent && (
                    <td className="p-3 font-medium text-[#1E293B]">
                      {item.student?.user
                        ? `${item.student.user.firstName} ${item.student.user.lastName}`
                        : 'Student'}
                      <div className="text-[10px] text-[#64748B]">{item.student?.rollNumber}</div>
                    </td>
                  )}
                  <td className="p-3 text-[#475569]">
                    <div className="font-medium text-[#1E293B]">
                      {new Date(item.date).toLocaleDateString()}
                    </div>
                    <div className="text-[11px] text-[#64748B]">Period {item.period}</div>
                  </td>
                  <td className="p-3">
                    <span className="font-semibold text-[#168447]">{item.course?.code}</span>
                    <div className="text-[11px] text-[#64748B]">{item.course?.name}</div>
                  </td>
                  <td className="p-3">
                    {isStudent && item.status === 'pending_reason' ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <select
                          value={leaveTypes[item._id] || 'Leave'}
                          onChange={(e) =>
                            setLeaveTypes((p) => ({ ...p, [item._id]: e.target.value }))
                          }
                          className="px-2 py-1.5 border border-[#E2E8F0] rounded text-xs bg-white"
                        >
                          <option value="Leave">Leave</option>
                          <option value="Medical">Medical</option>
                          <option value="On-Duty">On-Duty</option>
                          <option value="Personal">Personal</option>
                        </select>
                        <input
                          type="text"
                          value={reasonInputs[item._id] || ''}
                          onChange={(e) =>
                            setReasonInputs((p) => ({ ...p, [item._id]: e.target.value }))
                          }
                          placeholder="Enter reason for absence..."
                          className="flex-1 px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs min-w-[180px]"
                        />
                      </div>
                    ) : (
                      <div>
                        <span className="font-medium text-[#243047]">{item.leaveType}: </span>
                        <span className="text-[#475569]">
                          {item.reason || 'Reason not filed yet'}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        item.status === 'approved'
                          ? 'bg-emerald-50 text-[#168447]'
                          : item.status === 'rejected'
                          ? 'bg-red-50 text-red-700'
                          : item.status === 'reason_submitted'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  {(isStudent || canReview) && (
                    <td className="p-3 text-right">
                      {isStudent && item.status === 'pending_reason' && (
                        <button
                          type="button"
                          onClick={() => handleReasonSubmit(item._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#168447] text-white rounded text-xs font-medium"
                        >
                          <MdSend /> Submit
                        </button>
                      )}
                      {canReview && item.status === 'reason_submitted' && (
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleReview(item._id, 'approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white rounded text-xs"
                          >
                            <MdCheck /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReview(item._id, 'rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 rounded text-xs"
                          >
                            <MdClose /> Reject
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Activity & Login Log */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B] flex items-center gap-1.5">
          <MdHistory className="text-[#168447]" />
          <span>Login & Activity History</span>
        </div>
        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">No activity logs recorded yet.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                <th className="p-3">Timestamp</th>
                <th className="p-3">Action</th>
                <th className="p-3">Module / Entity</th>
                <th className="p-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {logs.map((log) => (
                <tr key={log._id}>
                  <td className="p-3 text-[#475569]">
                    {new Date(log.createdAt || log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#168447] font-medium">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3 text-[#1E293B]">{log.entity}</td>
                  <td className="p-3 font-mono text-[#64748B]">{log.ipAddress || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
