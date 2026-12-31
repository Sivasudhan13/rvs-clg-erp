import React, { useEffect, useState } from 'react';
import { MdSave } from 'react-icons/md';
import api from '../../services/api.js';

export default function MarksEntryPage({ title, subtitle }) {
  const [assessments, setAssessments] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState('');
  const [marksMap, setMarksMap] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/academics/assessments').then((r) => r.data?.data || []),
      api.get('/academics/students?limit=100').then((r) => r.data?.data || []),
    ]).then(([assList, stuList]) => {
      const a = Array.isArray(assList) ? assList : [];
      const s = Array.isArray(stuList) ? stuList : [];
      setAssessments(a);
      setStudents(s);
      if (a[0]) setSelectedAssessment(a[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selectedAssessment) return;
    api
      .get('/academics/marks', { params: { assessment: selectedAssessment } })
      .then((res) => {
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const next = {};
        list.forEach((m) => {
          const sid = m.student?._id || m.student;
          next[sid] = m.marksObtained;
        });
        setMarksMap(next);
      })
      .catch(() => {});
  }, [selectedAssessment]);

  const currentAss = assessments.find((a) => a._id === selectedAssessment);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    if (!currentAss) return;
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const batchId = currentAss.batch?._id || currentAss.batch;
      const targetStudents = batchId
        ? students.filter((s) => (s.batch?._id || s.batch) === batchId)
        : students;

      await Promise.all(
        targetStudents
          .filter((s) => marksMap[s._id] !== undefined && marksMap[s._id] !== '')
          .map((s) =>
            api.post('/academics/marks', {
              assessment: currentAss._id,
              student: s._id,
              course: currentAss.course?._id || currentAss.course,
              marksObtained: Number(marksMap[s._id]),
              maxMarks: Number(currentAss.maxMarks || 100),
            })
          )
      );
      setMsg('Marks saved successfully.');
    } catch (err) {
      setError(err?.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const visibleStudents = currentAss?.batch
    ? students.filter((s) => (s.batch?._id || s.batch) === (currentAss.batch?._id || currentAss.batch))
    : students;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B]">{title}</h1>
        <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
        <label className="block text-xs font-medium text-[#243047] mb-1">Select Assessment</label>
        <select
          value={selectedAssessment}
          onChange={(e) => setSelectedAssessment(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
        >
          {assessments.length === 0 && <option value="">No assessments configured yet</option>}
          {assessments.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name} — {a.course?.code} ({a.batch?.name}) [Max: {a.maxMarks}]
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Roll No</th>
                <th className="p-3">Student Name</th>
                <th className="p-3 text-right">Marks (Max {currentAss?.maxMarks || 100})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {visibleStudents.map((s) => (
                <tr key={s._id}>
                  <td className="p-3 font-mono text-[#475569]">{s.rollNumber}</td>
                  <td className="p-3 font-medium text-[#1E293B]">
                    {s.user?.firstName} {s.user?.lastName}
                  </td>
                  <td className="p-3 text-right">
                    <input
                      type="number"
                      min={0}
                      max={currentAss?.maxMarks || 100}
                      value={marksMap[s._id] ?? ''}
                      onChange={(e) =>
                        setMarksMap((prev) => ({ ...prev, [s._id]: e.target.value }))
                      }
                      className="w-24 px-2.5 py-1.5 border border-[#E2E8F0] rounded text-right"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !selectedAssessment}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdSave />
            <span>{saving ? 'Saving...' : 'Save Marks'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
