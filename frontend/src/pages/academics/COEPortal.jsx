import React, { useEffect, useState } from 'react';
import { MdCalculate, MdCheckCircle, MdEventAvailable, MdGrade, MdRule } from 'react-icons/md';
import api from '../../services/api.js';

export default function COEPortal() {
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [halls, setHalls] = useState([]);
  const [rules, setRules] = useState([]);
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Forms
  const [bookForm, setBookForm] = useState({
    hall: '',
    title: '',
    purpose: 'Seminar / Workshop',
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:30',
    endTime: '12:30',
  });
  const [ruleForm, setRuleForm] = useState({
    name: 'Anna Univ R2021',
    internalWeightage: 40,
    externalWeightage: 60,
    passPercentage: 50,
    minAttendancePercentage: 75,
  });
  const [resForm, setResForm] = useState({
    studentId: '',
    batchId: '',
    semester: 3,
    courseId: '',
    internalMarks: 36,
    externalMarks: 52,
  });

  const loadAll = async () => {
    try {
      const [bkRes, hRes, rlRes, rsRes, stRes, btRes, csRes] = await Promise.all([
        api.get('/coe/hall-bookings').then((r) => r.data?.data?.bookings || []).catch(() => []),
        api.get('/halls').then((r) => r.data?.data?.halls || []).catch(() => []),
        api.get('/coe/grading-rules').then((r) => r.data?.data?.rules || []).catch(() => []),
        api.get('/coe/results').then((r) => r.data?.data?.results || []).catch(() => []),
        api.get('/academics/students?limit=50').then((r) => r.data?.data || []).catch(() => []),
        api.get('/batches').then((r) => r.data?.data || []).catch(() => []),
        api.get('/courses').then((r) => r.data?.data || []).catch(() => []),
      ]);
      setBookings(bkRes);
      setHalls(hRes);
      setRules(rlRes);
      setResults(rsRes);
      const stuList = Array.isArray(stRes) ? stRes : [];
      const batList = Array.isArray(btRes) ? btRes : [];
      const crsList = Array.isArray(csRes) ? csRes : [];
      setStudents(stuList);
      setBatches(batList);
      setCourses(crsList);

      if (hRes[0] && !bookForm.hall) setBookForm((p) => ({ ...p, hall: hRes[0]._id }));
      if (stuList[0] && !resForm.studentId) {
        setResForm((p) => ({
          ...p,
          studentId: stuList[0]._id,
          batchId: batList[0]?._id || '',
          courseId: crsList[0]?._id || '',
        }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load COE data');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBookHall = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/coe/hall-bookings', bookForm);
      setBookForm((p) => ({ ...p, title: '' }));
      setMsg('Hall booked successfully (no time clash).');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to book hall');
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/coe/grading-rules', ruleForm);
      setMsg('Grading & Credit rule saved.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to create rule');
    }
  };

  const handleProcessResult = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await api.post('/coe/results/process', {
        studentId: resForm.studentId,
        batchId: resForm.batchId,
        semester: Number(resForm.semester),
        subjects: [
          {
            courseId: resForm.courseId,
            internalMarks: Number(resForm.internalMarks),
            externalMarks: Number(resForm.externalMarks),
          },
        ],
      });
      setMsg(res?.data?.message || 'Semester result processed.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to process result');
    }
  };

  const handlePublishResult = async (id) => {
    setError('');
    setMsg('');
    const res = await api.patch(`/coe/results/${id}/publish`, {});
    setMsg(res?.data?.message || 'Result published.');
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdGrade className="text-[#168447]" />
          <span>COE, Hall Booking & Result Processing Suite</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Clash-Free Seminar/Exam Hall Booking, Anna Univ. Grading Rules, SGPA/CGPA Calculation & Result Publishing
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-2">
        <button type="button" onClick={() => setTab('bookings')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'bookings' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdEventAvailable /> Hall & Event Booking ({bookings.length})
        </button>
        <button type="button" onClick={() => setTab('rules')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'rules' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdRule /> Grading & Credit Rules ({rules.length})
        </button>
        <button type="button" onClick={() => setTab('results')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'results' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdCalculate /> Result Processor & Publish ({results.length})
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {/* TAB 1: Hall & Seminar Booking */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          <form onSubmit={handleBookHall} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium mb-1">Hall / Room *</label>
              <select required value={bookForm.hall} onChange={(e) => setBookForm({ ...bookForm, hall: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                {halls.map((h) => <option key={h._id} value={h._id}>{h.name} ({h.type})</option>)}
              </select>
            </div>
            <div><label className="block text-[11px] font-medium mb-1">Event / Exam Title *</label><input type="text" required value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} placeholder="AI Symposium / IAT-1" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div>
              <label className="block text-[11px] font-medium mb-1">Purpose</label>
              <select value={bookForm.purpose} onChange={(e) => setBookForm({ ...bookForm, purpose: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                {['Examination', 'Seminar / Workshop', 'College Event', 'Placement Drive', 'Department Meeting'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div><label className="block text-[11px] font-medium mb-1">Date *</label><input type="date" required value={bookForm.date} onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div className="grid grid-cols-2 gap-1.5">
              <div><label className="block text-[11px] font-medium mb-1">Start</label><input type="time" value={bookForm.startTime} onChange={(e) => setBookForm({ ...bookForm, startTime: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
              <div><label className="block text-[11px] font-medium mb-1">End</label><input type="time" value={bookForm.endTime} onChange={(e) => setBookForm({ ...bookForm, endTime: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
            </div>
            <button type="submit" disabled={!bookForm.hall} className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Book Hall</button>
          </form>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b font-semibold text-[#475569]">
                  <th className="p-3">Hall</th>
                  <th className="p-3">Event / Exam</th>
                  <th className="p-3">Purpose</th>
                  <th className="p-3">Date & Time</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="p-3 font-semibold text-[#168447]">{b.hall?.name}</td>
                    <td className="p-3 font-medium text-[#1E293B]">{b.title}</td>
                    <td className="p-3 text-[#64748B]">{b.purpose}</td>
                    <td className="p-3">{new Date(b.date).toLocaleDateString()} · {b.startTime}–{b.endTime}</td>
                    <td className="p-3 capitalize">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Grading & Credit Rules */}
      {tab === 'rules' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateRule} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <div><label className="block text-[11px] font-medium mb-1">Rule Name *</label><input type="text" required value={ruleForm.name} onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Internal %</label><input type="number" value={ruleForm.internalWeightage} onChange={(e) => setRuleForm({ ...ruleForm, internalWeightage: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">External %</label><input type="number" value={ruleForm.externalWeightage} onChange={(e) => setRuleForm({ ...ruleForm, externalWeightage: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Pass % / Min Att %</label><input type="number" value={ruleForm.passPercentage} onChange={(e) => setRuleForm({ ...ruleForm, passPercentage: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Save Rule</button>
          </form>

          {rules.map((r) => (
            <div key={r._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-xs">
              <div className="font-bold text-sm text-[#1E293B]">{r.name}</div>
              <div className="text-[#64748B]">Weightage: Internal {r.internalWeightage}% + External {r.externalWeightage}% · Pass Min: {r.passPercentage}% · Attendance Eligibility: {r.minAttendancePercentage}%</div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(r.gradeSlabs || []).map((s) => (
                  <span key={s.grade} className="px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                    <strong>{s.grade}</strong> ({s.minScore}–{s.maxScore}) = {s.gradePoint} pts
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Semester Result Processor & Publish */}
      {tab === 'results' && (
        <div className="space-y-4">
          <form onSubmit={handleProcessResult} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium mb-1">Student</label>
              <select value={resForm.studentId} onChange={(e) => setResForm({ ...resForm, studentId: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg bg-white">
                {students.map((s) => <option key={s._id} value={s._id}>{s.rollNumber} — {s.user?.firstName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1">Batch</label>
              <select value={resForm.batchId} onChange={(e) => setResForm({ ...resForm, batchId: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg bg-white">
                {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1">Course</label>
              <select value={resForm.courseId} onChange={(e) => setResForm({ ...resForm, courseId: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg bg-white">
                {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            <div><label className="block text-[11px] font-medium mb-1">Internal (/40)</label><input type="number" max={40} min={0} value={resForm.internalMarks} onChange={(e) => setResForm({ ...resForm, internalMarks: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">External (/60)</label><input type="number" max={60} min={0} value={resForm.externalMarks} onChange={(e) => setResForm({ ...resForm, externalMarks: e.target.value })} className="w-full px-2 py-1.5 text-xs border rounded-lg" /></div>
            <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Calculate SGPA</button>
          </form>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b font-semibold text-[#475569]">
                  <th className="p-3">Student</th>
                  <th className="p-3">Sem</th>
                  <th className="p-3">Credits</th>
                  <th className="p-3">SGPA</th>
                  <th className="p-3">Arrears</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {results.map((r) => (
                  <tr key={r._id}>
                    <td className="p-3 font-medium">{r.student?.user?.firstName} {r.student?.user?.lastName} ({r.student?.rollNumber})</td>
                    <td className="p-3">Sem {r.semester}</td>
                    <td className="p-3">{r.earnedCredits} / {r.totalCredits}</td>
                    <td className="p-3 font-bold text-[#168447]">{r.sgpa}</td>
                    <td className="p-3">{r.arrearCount}</td>
                    <td className="p-3">{r.isPublished ? <span className="text-[#168447] font-semibold">Published</span> : 'Draft'}</td>
                    <td className="p-3 text-right">
                      {!r.isPublished && (
                        <button type="button" onClick={() => handlePublishResult(r._id)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white rounded">
                          <MdCheckCircle /> Publish
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
