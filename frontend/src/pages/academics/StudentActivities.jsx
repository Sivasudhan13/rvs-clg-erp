import React, { useEffect, useState } from 'react';
import { MdCheck, MdEmojiEvents } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function StudentActivities() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const isStaff = ['super_admin', 'admin', 'principal', 'hod', 'faculty'].includes(user?.role);

  const [activities, setActivities] = useState([]);
  const [filterCat, setFilterCat] = useState('');
  const [form, setForm] = useState({
    category: 'Achievement',
    title: '',
    organizationOrLevel: '',
    proofUrl: '',
    description: '',
  });
  const [msg, setMsg] = useState('');

  const loadAll = () => {
    api
      .get('/phase-a/activities', { params: filterCat ? { category: filterCat } : {} })
      .then((r) => setActivities(r.data?.data?.activities || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/phase-a/activities', form);
    setForm({ category: 'Achievement', title: '', organizationOrLevel: '', proofUrl: '', description: '' });
    setMsg('Record saved.');
    loadAll();
  };

  const handleApprove = async (id, status) => {
    await api.patch(`/phase-a/activities/${id}/review`, { status });
    loadAll();
  };

  const allowedCats = isStudent
    ? ['Achievement', 'Internship']
    : ['Achievement', 'Internship', 'Discipline', 'Class Committee'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdEmojiEvents className="text-[#168447]" />
          <span>Achievements, Internships, Discipline & Class Committee</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Track student hackathons/sports/NSS/NCC, internships, discipline records, and class committee minutes
        </p>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">{msg}</div>}

      <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-medium mb-1">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
            {allowedCats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="block text-[11px] font-medium mb-1">Title *</label><input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="SIH Hackathon / Zoho Intern" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
        <div><label className="block text-[11px] font-medium mb-1">Org / Level</label><input type="text" value={form.organizationOrLevel} onChange={(e) => setForm({ ...form, organizationOrLevel: e.target.value })} placeholder="National / Company" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
        <div><label className="block text-[11px] font-medium mb-1">Certificate / Proof URL</label><input type="url" value={form.proofUrl} onChange={(e) => setForm({ ...form, proofUrl: e.target.value })} placeholder="https://..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
        <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Submit</button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {['', 'Achievement', 'Internship', 'Discipline', 'Class Committee'].map((c) => (
          <button key={c || 'all'} type="button" onClick={() => setFilterCat(c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filterCat === c ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
            {c || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {activities.map((a) => (
          <div key={a._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#168447] font-semibold text-[10px]">{a.category}</span>
              <h3 className="text-sm font-bold text-[#1E293B] mt-1">{a.title}</h3>
              <div className="text-[#64748B]">
                {a.student?.user ? `${a.student.user.firstName} ${a.student.user.lastName} · ` : ''}
                {a.organizationOrLevel || '—'} · Status: <strong className="capitalize">{a.status}</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {a.proofUrl && <a href={a.proofUrl} target="_blank" rel="noopener noreferrer" className="text-[#168447] underline">Proof</a>}
              {isStaff && a.status === 'pending' && (
                <button type="button" onClick={() => handleApprove(a._id, 'approved')} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white rounded">
                  <MdCheck /> Approve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
