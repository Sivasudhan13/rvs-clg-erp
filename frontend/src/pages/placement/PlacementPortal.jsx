import React, { useEffect, useState } from 'react';
import {
  MdAdd,
  MdBusinessCenter,
  MdNotificationsActive,
  MdPhoneInTalk,
  MdSchool,
  MdWork,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function PlacementPortal() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const isStaff = !isStudent && user?.role !== 'parent';

  const [tab, setTab] = useState(isStudent ? 'drives' : 'overview');
  const [summary, setSummary] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [drives, setDrives] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [students, setStudents] = useState([]);

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Forms
  const [compForm, setCompForm] = useState({ name: '', industry: '', hrName: '', hrPhone: '', hrEmail: '', minCgpa: 6.5, nextFollowUpDate: '' });
  const [followUpModal, setFollowUpModal] = useState(null);
  const [followForm, setFollowForm] = useState({ mode: 'Call', notes: '', response: '', nextFollowUpDate: '' });
  const [driveForm, setDriveForm] = useState({ company: '', jobRole: '', packageLpa: '', driveDate: '', venue: 'RVS Placement Hall' });
  const [trainForm, setTrainForm] = useState({ title: '', category: 'Aptitude', trainerName: '', sessionDate: '', topic: '' });
  const [attModal, setAttModal] = useState(null);
  const [attMap, setAttMap] = useState({});

  const loadAll = async () => {
    try {
      const [drvRes, trnRes] = await Promise.all([
        api.get('/placement/drives'),
        api.get('/placement/trainings'),
      ]);
      const drvList = drvRes?.data?.data?.drives || [];
      setDrives(drvList);
      setTrainings(trnRes?.data?.data?.trainings || []);

      if (isStaff) {
        const [sumRes, compRes, stuRes] = await Promise.all([
          api.get('/placement/summary'),
          api.get('/placement/companies'),
          api.get('/academics/students?limit=50').catch(() => ({ data: { data: [] } })),
        ]);
        setSummary(sumRes?.data?.data || null);
        const compList = compRes?.data?.data?.companies || [];
        setCompanies(compList);
        if (compList[0] && !driveForm.company) {
          setDriveForm((p) => ({ ...p, company: compList[0]._id }));
        }
        setStudents(Array.isArray(stuRes?.data?.data) ? stuRes.data.data : []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load placement data');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/placement/companies', compForm);
      setCompForm({ name: '', industry: '', hrName: '', hrPhone: '', hrEmail: '', minCgpa: 6.5, nextFollowUpDate: '' });
      setMsg('Company added to CRM.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to add company');
    }
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpModal) return;
    try {
      await api.post(`/placement/companies/${followUpModal._id}/follow-up`, followForm);
      setFollowUpModal(null);
      setFollowForm({ mode: 'Call', notes: '', response: '', nextFollowUpDate: '' });
      setMsg('Follow-up & next reminder saved.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to save follow-up');
    }
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    try {
      await api.post('/placement/drives', driveForm);
      setDriveForm((p) => ({ ...p, jobRole: '', packageLpa: '', driveDate: '' }));
      setMsg('Placement drive scheduled.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to schedule drive');
    }
  };

  const handleApplyDrive = async (driveId) => {
    setError('');
    setMsg('');
    try {
      await api.post(`/placement/drives/${driveId}/apply`, {});
      setMsg('Registered for placement drive.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Already registered or ineligible');
    }
  };

  const handleUpdateApplicant = async (driveId, appId, roundStatus, attended) => {
    await api.patch(`/placement/drives/${driveId}/applicants/${appId}`, { roundStatus, attended });
    setMsg(`Applicant updated to ${roundStatus}.`);
    await loadAll();
  };

  const handleCreateTraining = async (e) => {
    e.preventDefault();
    await api.post('/placement/trainings', trainForm);
    setTrainForm({ title: '', category: 'Aptitude', trainerName: '', sessionDate: '', topic: '' });
    setMsg('Training session scheduled.');
    await loadAll();
  };

  const handleSaveTrainingAtt = async (e) => {
    e.preventDefault();
    if (!attModal) return;
    const attendance = students.map((s) => ({
      student: s._id,
      status: attMap[s._id] || 'present',
    }));
    await api.post(`/placement/trainings/${attModal._id}/attendance`, { attendance });
    setAttModal(null);
    setMsg('Training attendance saved.');
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdBusinessCenter className="text-[#168447]" />
          <span>Placement & Training Cell</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Company Follow-up CRM, Reminders, Campus Drives, Placed Students & Training Attendance
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-2">
        {isStaff && (
          <button type="button" onClick={() => setTab('overview')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab === 'overview' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
            Dashboard & Reminders
          </button>
        )}
        {isStaff && (
          <button type="button" onClick={() => setTab('companies')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab === 'companies' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
            Companies & Follow-ups ({companies.length})
          </button>
        )}
        <button type="button" onClick={() => setTab('drives')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab === 'drives' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          Drives & Placed Students ({drives.length})
        </button>
        <button type="button" onClick={() => setTab('training')} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab === 'training' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          Training & Attendance ({trainings.length})
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {/* TAB 1: Overview & Follow-up Reminders */}
      {tab === 'overview' && isStaff && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">Companies</div>
              <div className="text-2xl font-bold text-[#1E293B] mt-1">{summary?.totalCompanies ?? 0}</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">Upcoming Drives</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">{summary?.upcomingDrives ?? 0}</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">Placed Students</div>
              <div className="text-2xl font-bold text-[#168447] mt-1">{summary?.placedCount ?? 0}</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">Highest CTC</div>
              <div className="text-2xl font-bold text-[#1E293B] mt-1">{summary?.highestCtc ?? 0} LPA</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">Training Sessions</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{summary?.trainingsCount ?? 0}</div>
            </div>
          </div>

          {/* Due Follow-up Reminders */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h2 className="text-sm font-semibold text-[#1E293B] flex items-center gap-2 mb-3">
              <MdNotificationsActive className="text-amber-600" />
              <span>Follow-up Reminders Due Today / Overdue ({summary?.dueFollowUps?.length || 0})</span>
            </h2>
            {(summary?.dueFollowUps || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No overdue company follow-ups.</p>
            ) : (
              <div className="space-y-2">
                {summary.dueFollowUps.map((c) => (
                  <div key={c._id} className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between text-xs">
                    <div>
                      <strong>{c.name}</strong> ({c.hrName || 'HR'} · {c.hrPhone || '—'})
                      <div className="text-[11px] text-[#64748B]">
                        Due: {new Date(c.nextFollowUpDate).toLocaleDateString()} · Coordinator: {c.assignedCoordinator?.firstName}
                      </div>
                    </div>
                    <button type="button" onClick={() => setFollowUpModal(c)} className="px-3 py-1 bg-[#168447] text-white rounded">
                      Log Call
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Placement Team & Placed Students */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] mb-3">Placement & Training Team</h2>
              {(summary?.teamMembers || []).map((m) => (
                <div key={m._id} className="py-2 border-b last:border-0 text-xs flex justify-between">
                  <span className="font-medium">{m.firstName} {m.lastName}</span>
                  <span className="text-[#64748B] capitalize">{m.role.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] mb-3">Recently Placed Students</h2>
              {(summary?.placedList || []).length === 0 ? (
                <p className="text-xs text-[#64748B]">No selections recorded yet.</p>
              ) : (
                summary.placedList.map((p, i) => (
                  <div key={i} className="py-2 border-b last:border-0 text-xs flex justify-between">
                    <span><strong>{p.student?.user?.firstName} {p.student?.user?.lastName}</strong> ({p.company})</span>
                    <span className="font-semibold text-[#168447]">{p.packageLpa} LPA</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Companies & Follow-up CRM */}
      {tab === 'companies' && isStaff && (
        <div className="space-y-4">
          <form onSubmit={handleCreateCompany} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
            <div><label className="block text-[11px] font-medium mb-1">Company *</label><input type="text" required value={compForm.name} onChange={(e) => setCompForm({ ...compForm, name: e.target.value })} placeholder="Zoho / TCS" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">HR Name</label><input type="text" value={compForm.hrName} onChange={(e) => setCompForm({ ...compForm, hrName: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">HR Phone</label><input type="text" value={compForm.hrPhone} onChange={(e) => setCompForm({ ...compForm, hrPhone: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Min CGPA</label><input type="number" step="0.1" value={compForm.minCgpa} onChange={(e) => setCompForm({ ...compForm, minCgpa: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Next Follow-up</label><input type="date" value={compForm.nextFollowUpDate} onChange={(e) => setCompForm({ ...compForm, nextFollowUpDate: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg"><MdAdd className="inline" /> Add Company</button>
          </form>

          <div className="space-y-3">
            {companies.map((c) => (
              <div key={c._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#1E293B]">{c.name}</h3>
                    <div className="text-xs text-[#64748B]">HR: {c.hrName || '—'} · {c.hrPhone || '—'} · Min CGPA: {c.minCgpa}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.nextFollowUpDate && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-700">
                        Reminder: {new Date(c.nextFollowUpDate).toLocaleDateString()}
                      </span>
                    )}
                    <button type="button" onClick={() => setFollowUpModal(c)} className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#168447] text-white text-xs rounded-lg">
                      <MdPhoneInTalk /> Log Follow-up ({c.followUps?.length || 0})
                    </button>
                  </div>
                </div>
                {(c.followUps || []).length > 0 && (
                  <div className="bg-[#F8FAFC] rounded-lg p-2.5 text-xs space-y-1">
                    {c.followUps.slice(-2).map((f) => (
                      <div key={f._id}>
                        <strong>{f.mode}:</strong> {f.notes} {f.response ? `→ "${f.response}"` : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Drives & Placed Students */}
      {tab === 'drives' && (
        <div className="space-y-4">
          {isStaff && (
            <form onSubmit={handleCreateDrive} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-medium mb-1">Company *</label>
                <select required value={driveForm.company} onChange={(e) => setDriveForm({ ...driveForm, company: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                  {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div><label className="block text-[11px] font-medium mb-1">Job Role *</label><input type="text" required value={driveForm.jobRole} onChange={(e) => setDriveForm({ ...driveForm, jobRole: e.target.value })} placeholder="Software Engineer" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <div><label className="block text-[11px] font-medium mb-1">CTC (LPA) *</label><input type="number" step="0.1" required value={driveForm.packageLpa} onChange={(e) => setDriveForm({ ...driveForm, packageLpa: e.target.value })} placeholder="6.5" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <div><label className="block text-[11px] font-medium mb-1">Drive Date *</label><input type="date" required value={driveForm.driveDate} onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg"><MdWork className="inline" /> Schedule Drive</button>
            </form>
          )}

          {drives.map((d) => (
            <div key={d._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B]">{d.company?.name} — {d.jobRole}</h3>
                  <div className="text-xs text-[#64748B]">CTC: <strong>{d.packageLpa} LPA</strong> · Date: {new Date(d.driveDate).toLocaleDateString()} · Venue: {d.venue}</div>
                </div>
                {isStudent && (
                  <button type="button" onClick={() => handleApplyDrive(d._id)} className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">
                    Apply / Register
                  </button>
                )}
              </div>

              {isStaff && (d.applicants || []).length > 0 && (
                <div className="bg-[#F8FAFC] rounded-lg p-3 space-y-2 text-xs">
                  <div className="font-semibold text-[#243047]">Registered Students ({d.applicants.length})</div>
                  {d.applicants.map((a) => (
                    <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-1.5 last:border-0">
                      <span>{a.student?.user?.firstName} {a.student?.user?.lastName} ({a.student?.rollNumber})</span>
                      <div className="flex items-center gap-2">
                        <select
                          value={a.roundStatus}
                          onChange={(e) => handleUpdateApplicant(d._id, a._id, e.target.value, e.target.value !== 'absent')}
                          className="px-2 py-1 border rounded bg-white text-xs"
                        >
                          {['registered', 'aptitude', 'technical', 'hr', 'selected', 'rejected', 'absent'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: Training, Placement Games & Attendance */}
      {tab === 'training' && (
        <div className="space-y-4">
          {isStaff && (
            <form onSubmit={handleCreateTraining} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div><label className="block text-[11px] font-medium mb-1">Session Title *</label><input type="text" required value={trainForm.title} onChange={(e) => setTrainForm({ ...trainForm, title: e.target.value })} placeholder="Quantitative Aptitude" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <div>
                <label className="block text-[11px] font-medium mb-1">Category</label>
                <select value={trainForm.category} onChange={(e) => setTrainForm({ ...trainForm, category: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                  {['Aptitude', 'Coding & DSA', 'Soft Skills', 'Mock Interview', 'Placement Games', 'Company Specific'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-[11px] font-medium mb-1">Trainer / Staff *</label><input type="text" required value={trainForm.trainerName} onChange={(e) => setTrainForm({ ...trainForm, trainerName: e.target.value })} placeholder="Mr. Aravind" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <div><label className="block text-[11px] font-medium mb-1">Date *</label><input type="date" required value={trainForm.sessionDate} onChange={(e) => setTrainForm({ ...trainForm, sessionDate: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
              <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg"><MdSchool className="inline" /> Add Training</button>
            </form>
          )}

          {trainings.map((t) => (
            <div key={t._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#168447] text-[10px] font-semibold">{t.category}</span>
                <h3 className="text-sm font-bold text-[#1E293B] mt-1">{t.title}</h3>
                <div className="text-xs text-[#64748B]">Trainer: {t.trainerName} · Date: {new Date(t.sessionDate).toLocaleDateString()} · Attended: {t.attendance?.filter((x) => x.status === 'present').length || 0}</div>
              </div>
              {isStaff && (
                <button
                  type="button"
                  onClick={() => {
                    const init = {};
                    students.forEach((s) => { init[s._id] = 'present'; });
                    setAttMap(init);
                    setAttModal(t);
                  }}
                  className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg"
                >
                  Mark Training Attendance
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Follow-up Modal */}
      {followUpModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAddFollowUp} className="bg-white rounded-xl max-w-md w-full p-5 space-y-3 shadow-xl">
            <h3 className="text-sm font-bold">Log Follow-up — {followUpModal.name}</h3>
            <select value={followForm.mode} onChange={(e) => setFollowForm({ ...followForm, mode: e.target.value })} className="w-full px-3 py-2 text-xs border rounded-lg bg-white">
              {['Call', 'Email', 'Meeting', 'LinkedIn'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <textarea required rows={2} placeholder="What was discussed?" value={followForm.notes} onChange={(e) => setFollowForm({ ...followForm, notes: e.target.value })} className="w-full px-3 py-2 text-xs border rounded-lg" />
            <input type="text" placeholder="Company HR response..." value={followForm.response} onChange={(e) => setFollowForm({ ...followForm, response: e.target.value })} className="w-full px-3 py-2 text-xs border rounded-lg" />
            <div>
              <label className="block text-[11px] font-medium mb-1">Next Follow-up Reminder Date</label>
              <input type="date" value={followForm.nextFollowUpDate} onChange={(e) => setFollowForm({ ...followForm, nextFollowUpDate: e.target.value })} className="w-full px-3 py-2 text-xs border rounded-lg" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFollowUpModal(null)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-[#168447] text-white rounded-lg">Save Follow-up</button>
            </div>
          </form>
        </div>
      )}

      {/* Training Attendance Modal */}
      {attModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveTrainingAtt} className="bg-white rounded-xl max-w-lg w-full p-5 space-y-3 shadow-xl max-h-[80vh] overflow-y-auto">
            <h3 className="text-sm font-bold">Training Attendance — {attModal.title}</h3>
            <div className="space-y-1.5 text-xs">
              {students.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-1 border-b">
                  <span>{s.rollNumber} — {s.user?.firstName} {s.user?.lastName}</span>
                  <div className="space-x-1">
                    {['present', 'absent'].map((st) => (
                      <button key={st} type="button" onClick={() => setAttMap((p) => ({ ...p, [s._id]: st }))} className={`px-2 py-0.5 rounded capitalize ${attMap[s._id] === st ? (st === 'absent' ? 'bg-red-600 text-white' : 'bg-[#168447] text-white') : 'bg-gray-100'}`}>
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAttModal(null)} className="px-3 py-1.5 text-xs border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs bg-[#168447] text-white rounded-lg">Save Attendance</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
