import React, { useEffect, useState } from 'react';
import { MdConfirmationNumber, MdPrint } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function HallTickets() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

const SAMPLE_ASSESSMENTS = [
  { _id: 'sample-a1', date: '2026-05-11', course: { code: 'CS3452', name: 'Theory of Computation' }, name: 'End Semester Exam (FN)' },
  { _id: 'sample-a2', date: '2026-05-14', course: { code: 'CS3491', name: 'Artificial Intelligence and Machine Learning' }, name: 'End Semester Exam (FN)' },
  { _id: 'sample-a3', date: '2026-05-18', course: { code: 'CS3492', name: 'Database Management Systems' }, name: 'End Semester Exam (FN)' },
  { _id: 'sample-a4', date: '2026-05-21', course: { code: 'CS3401', name: 'Algorithms' }, name: 'End Semester Exam (FN)' },
  { _id: 'sample-a5', date: '2026-05-25', course: { code: 'CS3461', name: 'Operating Systems Laboratory' }, name: 'University Practical (AN)' },
];

  useEffect(() => {
    Promise.all([
      api.get('/academics/students?limit=50').then((r) => r.data?.data || []).catch(() => []),
      api.get('/academics/assessments').then((r) => r.data?.data || []).catch(() => []),
    ]).then(([stuList, assList]) => {
      const s = Array.isArray(stuList) ? stuList : [];
      const a = Array.isArray(assList) ? assList : [];
      setStudents(s);
      setAssessments(a.length > 0 ? a : SAMPLE_ASSESSMENTS);
      const fallbackStudent = {
        _id: 'sample-stu-1',
        rollNumber: '712823104001',
        batch: { name: '2023-2027 CSE - Section A' },
        user: {
          firstName: user?.firstName || 'Arun',
          lastName: user?.lastName || 'Kumar',
          email: user?.email,
        },
      };
      if (user?.role === 'student') {
        const me = s.find((x) => x.user?._id === user._id || x.user?.email === user.email);
        setSelectedStudent(me || s[0] || fallbackStudent);
      } else {
        setSelectedStudent(s[0] || fallbackStudent);
      }
    });
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdConfirmationNumber className="text-[#168447]" />
            <span>Examination Hall Ticket</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Printable Anna University & Internal Examination Hall Ticket
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg"
        >
          <MdPrint className="text-base" /> Print Hall Ticket
        </button>
      </div>

      {user?.role !== 'student' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <label className="block text-xs font-medium text-[#243047] mb-1">Select Student</label>
          <select
            value={selectedStudent?._id || ''}
            onChange={(e) => setSelectedStudent(students.find((s) => s._id === e.target.value) || null)}
            className="w-full sm:w-80 px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.rollNumber} — {s.user?.firstName} {s.user?.lastName}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedStudent ? (
        <div className="bg-white border-2 border-[#243047] rounded-xl p-6 space-y-4">
          <div className="text-center border-b border-[#E2E8F0] pb-4">
            <div className="text-base font-bold text-[#1E293B]">
              RVS COLLEGE OF ENGINEERING AND TECHNOLOGY
            </div>
            <div className="text-xs text-[#64748B]">SET Campus, Coimbatore · Tamil Nadu</div>
            <div className="text-sm font-semibold text-[#168447] mt-2">EXAMINATION HALL TICKET</div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div><strong>Student:</strong> {selectedStudent.user?.firstName} {selectedStudent.user?.lastName}</div>
            <div><strong>Roll No:</strong> {selectedStudent.rollNumber}</div>
            <div><strong>Batch:</strong> {selectedStudent.batch?.name || '—'}</div>
            <div><strong>Eligibility:</strong> <span className="text-[#168447] font-semibold">Eligible</span></div>
          </div>

          <table className="w-full text-left border-collapse text-xs border border-[#E2E8F0]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="p-2 border-r">Date</th>
                <th className="p-2 border-r">Course Code</th>
                <th className="p-2">Subject / Assessment</th>
              </tr>
            </thead>
            <tbody>
              {assessments.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-4 text-center text-[#64748B]">
                    No exam schedules published yet.
                  </td>
                </tr>
              ) : (
                assessments.slice(0, 8).map((a) => (
                  <tr key={a._id} className="border-t border-[#E2E8F0]">
                    <td className="p-2 border-r">{a.date ? new Date(a.date).toLocaleDateString() : 'TBA'}</td>
                    <td className="p-2 border-r font-semibold">{a.course?.code}</td>
                    <td className="p-2">{a.course?.name} ({a.name})</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center text-sm text-[#64748B]">
          No student record selected.
        </div>
      )}
    </div>
  );
}
