import React, { useEffect, useState } from 'react';
import { MdCheckCircle, MdFolderSpecial } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

const CHECKLIST_LABELS = [
  { key: 'syllabusUploaded', label: 'Syllabus Uploaded' },
  { key: 'lessonPlanReady', label: 'Lesson Plan Ready' },
  { key: 'studyMaterialsReady', label: 'Notes & Videos Ready' },
  { key: 'questionBankReady', label: 'Question Bank Ready' },
  { key: 'assignmentsPublished', label: 'Assignments Published' },
  { key: 'internalPapersUploaded', label: 'IAT Papers Uploaded' },
  { key: 'coAttainmentDone', label: 'CO Attainment Done' },
];

export default function CourseFiles() {
  const { user } = useAuth();
  const canVerify = ['super_admin', 'admin', 'principal', 'hod'].includes(user?.role);

  const [files, setFiles] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [form, setForm] = useState({ course: '', batch: '', faculty: '', semester: 3, courseObjectives: '' });
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    const [cfRes, cRes, bRes, fRes] = await Promise.all([
      api.get('/phase-a/course-files').then((r) => r.data?.data?.courseFiles || []).catch(() => []),
      api.get('/courses').then((r) => r.data?.data || []).catch(() => []),
      api.get('/batches').then((r) => r.data?.data || []).catch(() => []),
      api.get('/academics/faculty?limit=50').then((r) => r.data?.data || []).catch(() => []),
    ]);
    setFiles(cfRes);
    const cl = Array.isArray(cRes) ? cRes : [];
    const bl = Array.isArray(bRes) ? bRes : [];
    const fl = Array.isArray(fRes) ? fRes : [];
    setCourses(cl);
    setBatches(bl);
    setFacultyList(fl);
    if (cl[0] && !form.course) {
      setForm((p) => ({ ...p, course: cl[0]._id, batch: bl[0]?._id || '', faculty: fl[0]?._id || '' }));
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/phase-a/course-files', form);
    setMsg('Course File created.');
    loadAll();
  };

  const toggleItem = async (file, key) => {
    const updatedChecklist = { ...(file.checklist || {}), [key]: !file.checklist?.[key] };
    await api.patch(`/phase-a/course-files/${file._id}`, { checklist: updatedChecklist });
    loadAll();
  };

  const handleStatus = async (id, status) => {
    await api.patch(`/phase-a/course-files/${id}`, { status });
    setMsg(`Course File marked ${status}.`);
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdFolderSpecial className="text-[#168447]" />
          <span>Subject Course Files & Syllabus Coverage</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Track semester-wise Course File completion % and HOD verification
        </p>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{msg}</div>}

      <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-medium mb-1">Course</label>
          <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
            {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium mb-1">Batch</label>
          <select value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
            {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium mb-1">Faculty</label>
          <select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
            {facultyList.map((f) => <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>)}
          </select>
        </div>
        <div><label className="block text-[11px] font-medium mb-1">Semester</label><input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
        <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Create Course File</button>
      </form>

      <div className="space-y-3">
        {files.map((f) => (
          <div key={f._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">{f.course?.code} — {f.course?.name}</h3>
                <div className="text-xs text-[#64748B]">Batch: {f.batch?.name} · Sem {f.semester} · Faculty: {f.faculty?.user?.firstName} {f.faculty?.user?.lastName}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#168447]">{f.completionPercentage}% Complete</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-gray-100 capitalize">{f.status}</span>
                {f.status === 'draft' && (
                  <button type="button" onClick={() => handleStatus(f._id, 'submitted')} className="px-2.5 py-1 bg-blue-600 text-white text-xs rounded">Submit to HOD</button>
                )}
                {canVerify && f.status === 'submitted' && (
                  <button type="button" onClick={() => handleStatus(f._id, 'verified')} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white text-xs rounded"><MdCheckCircle /> Verify</button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CHECKLIST_LABELS.map((item) => (
                <label key={item.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-xs cursor-pointer">
                  <input type="checkbox" checked={Boolean(f.checklist?.[item.key])} onChange={() => toggleItem(f, item.key)} className="accent-[#168447]" />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
