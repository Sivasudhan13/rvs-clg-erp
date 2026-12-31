import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MdAnnouncement,
  MdFactCheck,
  MdLeaderboard,
  MdPerson,
  MdSchool,
  MdVerified,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';
import * as portalService from '../../services/portalService.js';

export default function ParentDashboard() {
  const { user } = useAuth();
  const [childrenData, setChildrenData] = useState([]);
  const [feeLedgers, setFeeLedgers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      portalService.getParentOverview().catch(() => ({ data: { childrenData: [] } })),
      portalService.getNotices().catch(() => ({ data: { notices: [] } })),
      api.get('/accounts/ledgers').then((r) => r.data?.data?.ledgers || []).catch(() => []),
    ])
      .then(([parentRes, noticeRes, ledgers]) => {
        if (!active) return;
        setChildrenData(parentRes?.data?.childrenData || []);
        setNotices((noticeRes?.data?.notices || []).slice(0, 4));
        setFeeLedgers(ledgers);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#243047] to-[#168447] rounded-2xl p-6 text-white shadow-sm">
        <div className="text-xs uppercase tracking-wider text-emerald-200 font-medium">
          RVS Parent Portal
        </div>
        <h1 className="text-2xl font-bold mt-1">
          Welcome, {user?.firstName} {user?.lastName}
        </h1>
        <p className="text-sm text-slate-200 mt-1">
          Monitor your ward&apos;s attendance, internal marks, certificates, and college notices.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-[#64748B] py-8 text-center">Loading student progress...</div>
      ) : childrenData.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center text-sm text-[#64748B]">
          No student record is linked to this parent account yet. Please contact the Admin office.
        </div>
      ) : (
        childrenData.map(({ student, attendanceSummary, marks, certificates, absenceLogs = [] }) => (
          <div key={student._id} className="space-y-4">
            {/* Student Summary Banner */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#EDF5F0] text-[#168447] flex items-center justify-center">
                  <MdPerson className="text-2xl" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1E293B]">
                    {student.user?.firstName} {student.user?.lastName}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {student.batch?.program?.department?.name || student.department?.name || 'Department'} ·{' '}
                    {student.batch?.name} · Roll: {student.rollNumber}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-xl font-bold text-[#168447]">
                    {attendanceSummary.percentage}%
                  </div>
                  <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                    <MdFactCheck /> Attendance
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-[#243047]">{marks.length}</div>
                  <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                    <MdLeaderboard /> Mark Entries
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-[#243047]">{certificates.length}</div>
                  <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                    <MdVerified /> Certificates
                  </div>
                </div>
              </div>
            </div>

            {attendanceSummary.percentage < 75 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl px-4 py-3">
                <strong>Attendance Alert:</strong> Current attendance ({attendanceSummary.percentage}%) is below Anna University&apos;s 75% eligibility threshold.
              </div>
            )}

            {/* Ward Absence & Leave Reason Log */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <h3 className="text-sm font-semibold text-[#1E293B] mb-3">
                Absence & Leave Reason Log
              </h3>
              {absenceLogs.length === 0 ? (
                <p className="text-xs text-[#64748B]">No absent periods recorded.</p>
              ) : (
                <div className="space-y-2">
                  {absenceLogs.map((a) => (
                    <div
                      key={a._id}
                      className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#1E293B]">
                          {new Date(a.date).toLocaleDateString()} · Period {a.period}
                        </span>
                        <span className="text-[#168447] font-medium ml-2">
                          ({a.course?.code} - {a.course?.name})
                        </span>
                        <div className="text-[#475569] mt-1">
                          <strong>{a.leaveType}:</strong>{' '}
                          {a.reason || 'Reason not submitted by student yet'}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium self-start sm:self-center ${
                          a.status === 'approved'
                            ? 'bg-emerald-50 text-[#168447]'
                            : a.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : a.status === 'reason_submitted'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {a.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {/* Ward Fee Ledger */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#1E293B]">Ward Fee Ledger & Receipts</h2>
          <Link to="/my-fees" className="text-xs text-[#168447] hover:underline font-medium">
            View details →
          </Link>
        </div>
        {feeLedgers.length === 0 ? (
          <p className="text-xs text-[#64748B]">No fee ledger records assigned yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>Total Fee: <strong>₹{feeLedgers[0].totalFee?.toLocaleString()}</strong></div>
            <div>Paid: <strong className="text-[#168447]">₹{feeLedgers[0].paidAmount?.toLocaleString()}</strong></div>
            <div>Balance: <strong className="text-red-600">₹{feeLedgers[0].balanceAmount?.toLocaleString()}</strong></div>
            <div>Status: <strong className="capitalize">{feeLedgers[0].status}</strong></div>
          </div>
        )}
      </div>

      {/* College Notices */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#1E293B] flex items-center gap-2">
            <MdAnnouncement className="text-[#168447]" />
            <span>College Notice Board</span>
          </h2>
          <Link to="/notices" className="text-xs text-[#168447] hover:underline font-medium">
            View all →
          </Link>
        </div>
        {notices.length === 0 ? (
          <p className="text-xs text-[#64748B]">No active notices.</p>
        ) : (
          <div className="space-y-2.5">
            {notices.map((n) => (
              <div key={n._id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1E293B]">{n.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-[#168447] font-medium">
                    {n.category}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{n.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
