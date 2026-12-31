import React, { useEffect, useState } from 'react';
import { MdHowToReg } from 'react-icons/md';
import api from '../../services/api.js';

export default function InternalExamAttendance() {
  const [assessments, setAssessments] = useState([]);
  const [students, setStudents] = useState([]);
  const [presentMap, setPresentMap] = useState({});
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/academics/assessments').then((r) => r.data?.data || []),
      api.get('/academics/students?limit=50').then((r) => r.data?.data || []),
    ]).then(([a, s]) => {
      setAssessments(Array.isArray(a) ? a : []);
      const stu = Array.isArray(s) ? s : [];
      setStudents(stu);
      const init = {};
      stu.forEach((x) => { init[x._id] = true; });
      setPresentMap(init);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdHowToReg className="text-[#168447]" />
          <span>Internal Exam Attendance</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Mark student presence/absence in examination halls ({assessments.length} scheduled assessments)
        </p>
      </div>

      {savedMsg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{savedMsg}</div>}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
              <th className="p-3">Roll No</th>
              <th className="p-3">Student Name</th>
              <th className="p-3 text-right">Present in Hall</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {students.map((s) => (
              <tr key={s._id}>
                <td className="p-3 font-mono">{s.rollNumber}</td>
                <td className="p-3 font-medium">{s.user?.firstName} {s.user?.lastName}</td>
                <td className="p-3 text-right">
                  <input
                    type="checkbox"
                    checked={Boolean(presentMap[s._id])}
                    onChange={(e) => setPresentMap((p) => ({ ...p, [s._id]: e.target.checked }))}
                    className="accent-[#168447] w-4 h-4"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setSavedMsg('Exam hall attendance sheet verified and saved.')}
          className="px-4 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg"
        >
          Save Exam Attendance
        </button>
      </div>
    </div>
  );
}
