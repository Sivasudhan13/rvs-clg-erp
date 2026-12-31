import React, { useEffect, useState } from 'react';
import { MdPsychology } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function MentoringPortal() {
  const { user } = useAuth();
  const isStaff = ['super_admin', 'admin', 'principal', 'hod', 'faculty'].includes(user?.role);

  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    student: '',
    semester: 3,
    attendancePercentage: 85,
    arrearCount: 0,
    studentGoals: '',
    actionTaken: '',
    confidentialNotes: '',
  });
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    const [mRes, sRes] = await Promise.all([
      api.get('/phase-a/mentoring').then((r) => r.data?.data?.records || []).catch(() => []),
      isStaff ? api.get('/academics/students?limit=50').then((r) => r.data?.data || []).catch(() => []) : Promise.resolve([]),
    ]);
    setRecords(mRes);
    const sl = Array.isArray(sRes) ? sRes : [];
    setStudents(sl);
    if (sl[0] && !form.student) setForm((p) => ({ ...p, student: sl[0]._id }));
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/phase-a/mentoring', form);
    setForm((p) => ({ ...p, studentGoals: '', actionTaken: '', confidentialNotes: '' }));
    setMsg('Mentoring & Counselling record saved.');
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdPsychology className="text-[#168447]" />
          <span>Student Mentoring & Counselling</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Track academic progress, arrear alerts, goals, and mentor-only confidential counselling notes
        </p>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{msg}</div>}

      {isStaff && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium mb-1">Student *</label>
              <select required value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                {students.map((s) => <option key={s._id} value={s._id}>{s.rollNumber} — {s.user?.firstName}</option>)}
              </select>
            </div>
            <div><label className="block text-[11px] font-medium mb-1">Attendance %</label><input type="number" value={form.attendancePercentage} onChange={(e) => setForm({ ...form, attendancePercentage: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Arrears</label><input type="number" value={form.arrearCount} onChange={(e) => setForm({ ...form, arrearCount: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Student Goals</label><input type="text" value={form.studentGoals} onChange={(e) => setForm({ ...form, studentGoals: e.target.value })} placeholder="Placement / GATE" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-[11px] font-medium mb-1">Action Taken</label><input type="text" value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} placeholder="Extra coaching advised" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Confidential Counselling Notes (Mentor/Principal only)</label><input type="text" value={form.confidentialNotes} onChange={(e) => setForm({ ...form, confidentialNotes: e.target.value })} placeholder="Private notes..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-4 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Save Mentoring Log</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {records.map((r) => (
          <div key={r._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-1">
            <div className="flex justify-between">
              <strong className="text-sm text-[#1E293B]">{r.student?.user?.firstName} {r.student?.user?.lastName} ({r.student?.rollNumber})</strong>
              <span className="text-[#64748B]">Mentor: {r.mentor?.firstName} {r.mentor?.lastName}</span>
            </div>
            <div>Attendance: <strong>{r.attendancePercentage}%</strong> · Arrears: <strong>{r.arrearCount}</strong> · Goals: {r.studentGoals || '—'}</div>
            <div>Action Taken: {r.actionTaken || '—'}</div>
            {r.confidentialNotes && (
              <div className="mt-1 p-2 rounded bg-amber-50 border border-amber-200 text-amber-900">
                <strong>Confidential Notes:</strong> {r.confidentialNotes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
