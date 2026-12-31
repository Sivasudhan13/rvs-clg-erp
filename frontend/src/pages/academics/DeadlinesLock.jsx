import React, { useEffect, useState } from 'react';
import { MdLock, MdLockOpen } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function DeadlinesLock() {
  const { user } = useAuth();
  const canManage = ['super_admin', 'admin', 'principal', 'coe_admin'].includes(user?.role);

  const [deadlines, setDeadlines] = useState([]);
  const [form, setForm] = useState({ module: 'attendance', title: '', lockDate: new Date().toISOString().slice(0, 10) });
  const [msg, setMsg] = useState('');

  const loadAll = () => {
    api.get('/phase-a/deadlines').then((r) => setDeadlines(r.data?.data?.deadlines || [])).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/phase-a/deadlines', form);
    setForm({ module: 'attendance', title: '', lockDate: new Date().toISOString().slice(0, 10) });
    setMsg('Deadline rule added.');
    loadAll();
  };

  const handleToggle = async (id) => {
    const res = await api.patch(`/phase-a/deadlines/${id}/toggle`, {});
    setMsg(res?.data?.message || 'Lock status toggled.');
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdLock className="text-[#168447]" />
          <span>Deadline-Based Data Locking</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Lock Attendance, Internal Marks, Lesson Plans, or Course Files after academic deadlines
        </p>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{msg}</div>}

      {canManage && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-medium mb-1">Module</label>
            <select value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
              <option value="attendance">Attendance Entry</option>
              <option value="internal_marks">Internal Marks Entry</option>
              <option value="lesson_plan">Lesson Plan</option>
              <option value="course_file">Course File</option>
            </select>
          </div>
          <div><label className="block text-[11px] font-medium mb-1">Deadline Title *</label><input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="IAT-1 Marks Lock" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
          <div><label className="block text-[11px] font-medium mb-1">Lock Date *</label><input type="date" required value={form.lockDate} onChange={(e) => setForm({ ...form, lockDate: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
          <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Add Deadline</button>
        </form>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8FAFC] border-b font-semibold text-[#475569]">
              <th className="p-3">Title</th>
              <th className="p-3">Module</th>
              <th className="p-3">Lock Date</th>
              <th className="p-3">Status</th>
              {canManage && <th className="p-3 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {deadlines.map((d) => (
              <tr key={d._id}>
                <td className="p-3 font-medium">{d.title}</td>
                <td className="p-3 capitalize">{d.module.replace('_', ' ')}</td>
                <td className="p-3">{new Date(d.lockDate).toLocaleDateString()}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${d.isLocked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-[#168447]'}`}>
                    {d.isLocked ? 'Locked' : 'Open'}
                  </span>
                </td>
                {canManage && (
                  <td className="p-3 text-right">
                    <button type="button" onClick={() => handleToggle(d._id)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F8FAFC] border rounded">
                      {d.isLocked ? <><MdLockOpen /> Unlock</> : <><MdLock /> Lock Now</>}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
