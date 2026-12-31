import React, { useEffect, useState } from 'react';
import { MdFactCheck, MdSave } from 'react-icons/md';
import api from '../../services/api.js';

export default function Attendance() {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [students, setStudents] = useState([]);
  const [timetableSlots, setTimetableSlots] = useState([]);

  const [batch, setBatch] = useState('');
  const [course, setCourse] = useState('');
  const [faculty, setFaculty] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [period, setPeriod] = useState(1);
  const [statuses, setStatuses] = useState({});

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/batches').then((r) => r.data?.data || []),
      api.get('/courses').then((r) => r.data?.data || []),
      api.get('/academics/faculty').then((r) => r.data?.data || []),
      api.get('/academic-years').then((r) => r.data?.data || []),
      api.get('/academics/students?limit=100').then((r) => r.data?.data || []),
      api.get('/academics/timetable').then((r) => r.data?.data || []).catch(() => []),
    ]).then(([b, c, f, ay, s, tt]) => {
      setBatches(b);
      setCourses(c);
      setFacultyList(f);
      setAcademicYears(ay);
      setStudents(s);
      setTimetableSlots(Array.isArray(tt) ? tt : []);
      if (b[0]) setBatch(b[0]._id);
      if (c[0]) setCourse(c[0]._id);
      if (f[0]) setFaculty(f[0]._id);
      if (ay[0]) setAcademicYear(ay[0]._id);
      const init = {};
      s.forEach((st) => {
        init[st._id] = 'present';
      });
      setStatuses(init);
    });
  }, []);

  const filteredStudents = batch
    ? students.filter((s) => (s.batch?._id || s.batch) === batch)
    : students;

  const selectedBatchObj = batches.find((b) => b._id === batch);

  const markAll = (statusValue) => {
    const next = { ...statuses };
    filteredStudents.forEach((s) => {
      next[s._id] = statusValue;
    });
    setStatuses(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const records = filteredStudents.map((s) => ({
        student: s._id,
        status: statuses[s._id] || 'present',
      }));
      await api.post('/academics/attendance', {
        date,
        batch,
        course,
        faculty,
        academicYear,
        period: Number(period),
        records,
      });
      setMsg('Attendance saved! Any absent students automatically received an Absence Reason Log.');
    } catch (err) {
      setError(err?.message || 'Failed to save attendance (slot may already be recorded)');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdFactCheck className="text-[#168447]" />
          <span>Period-wise Attendance Entry</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Marking a student Absent automatically notifies their Absence Log & Parent Portal
        </p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {/* Quick-Select Timetable Hours */}
      {timetableSlots.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-[#243047]">
            Quick-Select Scheduled Hours ({new Date(date).toLocaleDateString('en-US', { weekday: 'long' })})
          </div>
          <div className="flex flex-wrap gap-2">
            {timetableSlots
              .filter(
                (slot) =>
                  slot.day === new Date(date).toLocaleDateString('en-US', { weekday: 'long' })
              )
              .map((slot) => (
                <button
                  key={slot._id}
                  type="button"
                  onClick={() => {
                    if (slot.batch?._id) setBatch(slot.batch._id);
                    if (slot.course?._id) setCourse(slot.course._id);
                    if (slot.faculty?._id) setFaculty(slot.faculty._id);
                    setPeriod(slot.period);
                  }}
                  className={`px-3 py-2 rounded-lg border text-left text-xs transition-colors ${
                    Number(period) === Number(slot.period) && course === slot.course?._id
                      ? 'bg-[#168447] text-white border-[#168447]'
                      : 'bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#168447]'
                  }`}
                >
                  <div className="font-semibold">Period {slot.period} · {slot.course?.code}</div>
                  <div className="text-[10px] opacity-80">{slot.batch?.name}</div>
                </button>
              ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Batch</label>
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
              {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Course</label>
            <select value={course} onChange={(e) => setCourse(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
              {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Faculty</label>
            <select value={faculty} onChange={(e) => setFaculty(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
              {facultyList.map((f) => <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Period</label>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => <option key={p} value={p}>Period {p}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-[#475569] space-x-3">
              <span>
                <strong>Advisor:</strong>{' '}
                {selectedBatchObj?.classAdvisor?.user
                  ? `${selectedBatchObj.classAdvisor.user.firstName} ${selectedBatchObj.classAdvisor.user.lastName}`
                  : 'Not assigned'}
              </span>
              <span>
                <strong>Tutor:</strong>{' '}
                {(selectedBatchObj?.tutors || [])
                  .map((t) => `${t.user?.firstName || ''} ${t.user?.lastName || ''}`.trim())
                  .join(', ') || 'Not assigned'}
              </span>
              <span>
                <strong>Coordinator:</strong>{' '}
                {(selectedBatchObj?.coordinators || [])
                  .map((c) => `${c.faculty?.user?.firstName || ''} (${c.roleTitle})`)
                  .join(', ') || 'Not assigned'}
              </span>
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => markAll('present')} className="px-2.5 py-1 bg-emerald-50 text-[#168447] rounded font-medium">
                Mark All Present
              </button>
              <button type="button" onClick={() => markAll('absent')} className="px-2.5 py-1 bg-red-50 text-red-700 rounded font-medium">
                Mark All Absent
              </button>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Roll No</th>
                <th className="p-3">Student Name</th>
                <th className="p-3 text-right">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredStudents.map((s) => (
                <tr key={s._id}>
                  <td className="p-3 font-mono text-[#475569]">{s.rollNumber}</td>
                  <td className="p-3 font-medium text-[#1E293B]">{s.user?.firstName} {s.user?.lastName}</td>
                  <td className="p-3 text-right space-x-1">
                    {['present', 'absent', 'late', 'excused'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatuses((prev) => ({ ...prev, [s._id]: st }))}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize ${
                          (statuses[s._id] || 'present') === st
                            ? st === 'absent'
                              ? 'bg-red-600 text-white'
                              : 'bg-[#168447] text-white'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdSave />
            <span>{saving ? 'Saving...' : 'Submit Attendance'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
