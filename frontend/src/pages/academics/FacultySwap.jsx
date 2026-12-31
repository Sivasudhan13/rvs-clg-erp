import React, { useEffect, useState } from 'react';
import { MdSwapHoriz } from 'react-icons/md';
import api from '../../services/api.js';

export default function FacultySwap() {
  const [slots, setSlots] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = () => {
    Promise.all([
      api.get('/academics/timetable').then((r) => r.data?.data || []),
      api.get('/academics/faculty').then((r) => r.data?.data || []),
    ]).then(([tt, fac]) => {
      setSlots(Array.isArray(tt) ? tt : []);
      setFacultyList(Array.isArray(fac) ? fac : []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSwap = async (slotId) => {
    const facultyId = selectedFaculty[slotId];
    if (!facultyId) return;
    await api.patch(`/academics/timetable/${slotId}`, { faculty: facultyId });
    setMsg('Substitute faculty assigned to timetable slot.');
    loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdSwapHoriz className="text-[#168447]" />
          <span>Faculty Swap & Substitute Allocation</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Reassign or substitute faculty for any scheduled timetable period
        </p>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{msg}</div>}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {slots.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">No timetable slots found. Generate a timetable first.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Day & Period</th>
                <th className="p-3">Course</th>
                <th className="p-3">Current Faculty</th>
                <th className="p-3">Substitute Faculty</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {slots.slice(0, 30).map((s) => (
                <tr key={s._id}>
                  <td className="p-3 font-medium text-[#1E293B]">{s.day} · P{s.period}</td>
                  <td className="p-3 text-[#168447] font-semibold">{s.course?.code} - {s.course?.name}</td>
                  <td className="p-3 text-[#475569]">{s.faculty?.user?.firstName} {s.faculty?.user?.lastName}</td>
                  <td className="p-3">
                    <select
                      value={selectedFaculty[s._id] || ''}
                      onChange={(e) => setSelectedFaculty((p) => ({ ...p, [s._id]: e.target.value }))}
                      className="px-2 py-1 border border-[#E2E8F0] rounded bg-white"
                    >
                      <option value="">Select Faculty</option>
                      {facultyList.map((f) => (
                        <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => handleSwap(s._id)} className="px-3 py-1 bg-[#168447] text-white rounded">
                      Swap
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
