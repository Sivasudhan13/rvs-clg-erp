import React, { useEffect, useState } from 'react';
import { MdLeaderboard } from 'react-icons/md';
import api from '../../services/api.js';

export default function Results() {
  const [semesterResults, setSemesterResults] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/coe/results').then((r) => r.data?.data?.results || []).catch(() => []),
      api.get('/academics/marks').then((r) => (Array.isArray(r.data?.data) ? r.data.data : [])).catch(() => []),
    ])
      .then(([semRes, mkRes]) => {
        setSemesterResults(semRes);
        setMarks(mkRes);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdLeaderboard className="text-[#168447]" />
          <span>Examination Results & SGPA</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Published Anna University Semester Results (SGPA / Credits / Grades) & Internal Marks
        </p>
      </div>

      {/* Published Semester Results */}
      {semesterResults.length > 0 && (
        <div className="space-y-3">
          {semesterResults.map((sr) => (
            <div key={sr._id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h2 className="text-sm font-bold text-[#1E293B]">
                    Semester {sr.semester} — {sr.student?.user?.firstName} {sr.student?.user?.lastName} ({sr.student?.rollNumber})
                  </h2>
                  <div className="text-xs text-[#64748B]">Batch: {sr.batch?.name}</div>
                </div>
                <div className="flex gap-4 text-xs">
                  <span>Earned Credits: <strong>{sr.earnedCredits}/{sr.totalCredits}</strong></span>
                  <span>SGPA: <strong className="text-[#168447] text-sm">{sr.sgpa}</strong></span>
                  <span>Arrears: <strong className={sr.arrearCount > 0 ? 'text-red-600' : 'text-[#168447]'}>{sr.arrearCount}</strong></span>
                </div>
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#64748B] border-b">
                    <th className="py-1.5">Course</th>
                    <th className="py-1.5">Internal</th>
                    <th className="py-1.5">External</th>
                    <th className="py-1.5">Total</th>
                    <th className="py-1.5">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {(sr.subjects || []).map((sub, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-1.5 font-medium">{sub.course?.code} - {sub.course?.name}</td>
                      <td className="py-1.5">{sub.internalMarks}</td>
                      <td className="py-1.5">{sub.externalMarks}</td>
                      <td className="py-1.5 font-semibold">{sub.totalMarks}</td>
                      <td className={`py-1.5 font-bold ${sub.isPass ? 'text-[#168447]' : 'text-red-600'}`}>{sub.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Internal Assessment Marks */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <div className="px-4 py-3 bg-[#F8FAFC] border-b text-xs font-semibold text-[#1E293B]">
          Internal Assessment Mark Entries
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading results...</div>
        ) : marks.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">No internal mark entries published yet.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Student</th>
                <th className="p-3">Course</th>
                <th className="p-3">Assessment</th>
                <th className="p-3">Marks</th>
                <th className="p-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {marks.map((m) => {
                const pct = m.maxMarks ? (m.marksObtained / m.maxMarks) * 100 : 0;
                const pass = pct >= 50;
                return (
                  <tr key={m._id}>
                    <td className="p-3 font-medium text-[#1E293B]">
                      {m.student?.user ? `${m.student.user.firstName} ${m.student.user.lastName}` : m.student?.rollNumber || 'Student'}
                    </td>
                    <td className="p-3 text-[#168447] font-semibold">{m.course?.code} - {m.course?.name}</td>
                    <td className="p-3 text-[#475569]">{m.assessment?.name || 'Assessment'}</td>
                    <td className="p-3 font-semibold">{m.marksObtained} / {m.maxMarks}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${pass ? 'bg-emerald-50 text-[#168447]' : 'bg-red-50 text-red-700'}`}>
                        {pass ? 'PASS' : 'RA'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
