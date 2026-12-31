import React, { useEffect, useState } from 'react';
import { MdAnalytics, MdCheckCircle, MdDownload, MdFactCheck, MdVerified } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';

export default function AccreditationPortal() {
  const { user } = useAuth();
  const canVerify = ['super_admin', 'admin', 'principal', 'dean', 'hod'].includes(user?.role);

  const [tab, setTab] = useState('live');
  const [live, setLive] = useState(null);
  const [mappings, setMappings] = useState([]);
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [frameworkFilter, setFrameworkFilter] = useState('');

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [obeForm, setObeForm] = useState({
    course: '',
    batch: '',
    semester: 3,
    coCode: 'CO1',
    coDesc: 'Analyze asymptotic complexity and data structures',
    targetPercentage: 60,
    indirectAttainment: 80,
    po1: 3,
    po2: 2,
    pso1: 3,
    gapIdentified: '',
    correctiveAction: '',
  });

  const [accForm, setAccForm] = useState({
    framework: 'NAAC',
    criterionCode: 'NAAC-C1',
    metricTitle: '',
    department: '',
    targetValue: '',
    achievedValue: '',
    evidenceUrl: '',
  });

  const loadAll = async () => {
    try {
      const [liveRes, obeRes, accRes, cRes, bRes, dRes] = await Promise.all([
        api.get('/phase-e/accreditation/live-metrics').then((r) => r.data?.data || null).catch(() => null),
        api.get('/phase-e/obe').then((r) => r.data?.data?.mappings || []).catch(() => []),
        api.get('/phase-e/accreditation', { params: frameworkFilter ? { framework: frameworkFilter } : {} }).then((r) => r.data?.data?.records || []).catch(() => []),
        api.get('/courses').then((r) => r.data?.data || []).catch(() => []),
        api.get('/batches').then((r) => r.data?.data || []).catch(() => []),
        api.get('/departments').then((r) => r.data?.data || []).catch(() => []),
      ]);
      setLive(liveRes);
      setMappings(obeRes);
      setRecords(accRes);
      const cl = Array.isArray(cRes) ? cRes : [];
      const bl = Array.isArray(bRes) ? bRes : [];
      const dl = Array.isArray(dRes) ? dRes : [];
      setCourses(cl);
      setBatches(bl);
      setDepartments(dl);
      if (cl[0] && !obeForm.course) {
        setObeForm((p) => ({ ...p, course: cl[0]._id, batch: bl[0]?._id || '' }));
      }
      if (dl[0] && !accForm.department) {
        setAccForm((p) => ({ ...p, department: dl[0]._id }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load accreditation data');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameworkFilter]);

  const handleSaveOBE = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/phase-e/obe', {
        course: obeForm.course,
        batch: obeForm.batch,
        semester: Number(obeForm.semester),
        gapIdentified: obeForm.gapIdentified,
        correctiveAction: obeForm.correctiveAction,
        courseOutcomes: [
          {
            code: obeForm.coCode,
            description: obeForm.coDesc,
            targetPercentage: Number(obeForm.targetPercentage),
            indirectAttainment: Number(obeForm.indirectAttainment),
            po1: Number(obeForm.po1),
            po2: Number(obeForm.po2),
            pso1: Number(obeForm.pso1),
          },
        ],
      });
      setMsg('OBE CO-PO-PSO mapping & attainment calculated and saved.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to save OBE mapping');
    }
  };

  const handleSaveAcc = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/phase-e/accreditation', accForm);
      setAccForm((p) => ({ ...p, metricTitle: '', targetValue: '', achievedValue: '', evidenceUrl: '' }));
      setMsg(`${accForm.framework} metric submitted.`);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Failed to submit metric');
    }
  };

  const handleVerify = async (id) => {
    await api.patch(`/phase-e/accreditation/${id}/verify`, {});
    setMsg('Accreditation record verified by IQAC/Admin.');
    await loadAll();
  };

  const exportAccreditationCSV = () => {
    if (!records.length) return;
    const headers = ['Framework', 'Criterion', 'Metric Title', 'Department', 'Target', 'Achieved', 'Status'];
    const rows = records.map((r) => [
      r.framework,
      r.criterionCode,
      r.metricTitle,
      r.department?.code || 'Institution',
      r.targetValue || '',
      r.achievedValue || '',
      r.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rvs-accreditation-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdVerified className="text-[#168447]" />
            <span>NAAC / NBA / NIRF / IQAC & OBE Accreditation Portal</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Live Institutional Metrics, CO-PO-PSO Direct/Indirect Attainment & Accreditation Evidence Repository
          </p>
        </div>
        <button type="button" onClick={exportAccreditationCSV} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#168447] text-xs font-medium rounded-lg">
          <MdDownload className="text-base" /> Export CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-2">
        <button type="button" onClick={() => setTab('live')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'live' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdAnalytics /> Live NAAC / NIRF Metrics
        </button>
        <button type="button" onClick={() => setTab('obe')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'obe' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdFactCheck /> OBE (CO-PO-PSO Attainment) ({mappings.length})
        </button>
        <button type="button" onClick={() => setTab('evidence')} className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 ${tab === 'evidence' ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
          <MdVerified /> NAAC / NBA / NIRF / IQAC Evidence ({records.length})
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {/* TAB 1: Live Institutional Metrics */}
      {tab === 'live' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Active Students', value: live?.students ?? 0 },
            { label: 'Faculty Members', value: live?.faculty ?? 0 },
            { label: 'Faculty : Student Ratio', value: live?.facultyStudentRatio ?? '—' },
            { label: 'Departments', value: live?.departments ?? 0 },
            { label: 'Courses Offered', value: live?.courses ?? 0 },
            { label: 'Research Publications', value: live?.publications ?? 0 },
            { label: 'Placed Students', value: live?.placedStudents ?? 0 },
            { label: 'Approved Student Achievements', value: live?.achievements ?? 0 },
          ].map((m) => (
            <div key={m.label} className="bg-white border border-[#E2E8F0] rounded-xl p-4">
              <div className="text-xs text-[#64748B]">{m.label}</div>
              <div className="text-2xl font-bold text-[#1E293B] mt-1">{m.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: OBE CO-PO-PSO Attainment */}
      {tab === 'obe' && (
        <div className="space-y-4">
          <form onSubmit={handleSaveOBE} className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-medium mb-1">Course *</label>
                <select value={obeForm.course} onChange={(e) => setObeForm({ ...obeForm, course: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1">CO Code</label>
                <input type="text" value={obeForm.coCode} onChange={(e) => setObeForm({ ...obeForm, coCode: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1">PO1 / PO2 / PSO1 (0-3)</label>
                <div className="grid grid-cols-3 gap-1">
                  <input type="number" min={0} max={3} value={obeForm.po1} onChange={(e) => setObeForm({ ...obeForm, po1: e.target.value })} className="px-1.5 py-1.5 text-xs border rounded" />
                  <input type="number" min={0} max={3} value={obeForm.po2} onChange={(e) => setObeForm({ ...obeForm, po2: e.target.value })} className="px-1.5 py-1.5 text-xs border rounded" />
                  <input type="number" min={0} max={3} value={obeForm.pso1} onChange={(e) => setObeForm({ ...obeForm, pso1: e.target.value })} className="px-1.5 py-1.5 text-xs border rounded" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1">Indirect Survey %</label>
                <input type="number" min={0} max={100} value={obeForm.indirectAttainment} onChange={(e) => setObeForm({ ...obeForm, indirectAttainment: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg" />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1">Gap / Corrective Action</label>
                <input type="text" value={obeForm.correctiveAction} onChange={(e) => setObeForm({ ...obeForm, correctiveAction: e.target.value })} placeholder="Extra tutorial hours" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" />
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Calculate & Save</button>
              </div>
            </div>
          </form>

          <div className="space-y-3">
            {mappings.map((m) => (
              <div key={m._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-2">
                <div className="font-bold text-sm text-[#1E293B]">{m.course?.code} — {m.course?.name}</div>
                {(m.courseOutcomes || []).map((co, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap justify-between gap-2">
                    <span><strong>{co.code}:</strong> {co.description} (PO1:{co.po1}, PO2:{co.po2}, PSO1:{co.pso1})</span>
                    <span>Direct: <strong>{co.directAttainment}%</strong> · Indirect: <strong>{co.indirectAttainment}%</strong> · Overall: <strong className="text-[#168447]">{co.overallAttainment}%</strong></span>
                  </div>
                ))}
                {m.correctiveAction && <div className="text-[#64748B]">Corrective Action: {m.correctiveAction}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NAAC / NBA / NIRF / IQAC Evidence */}
      {tab === 'evidence' && (
        <div className="space-y-4">
          <form onSubmit={handleSaveAcc} className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium mb-1">Framework</label>
              <select value={accForm.framework} onChange={(e) => setAccForm({ ...accForm, framework: e.target.value })} className="w-full px-2.5 py-1.5 text-xs border rounded-lg bg-white">
                {['NAAC', 'NBA', 'NIRF', 'IQAC'].map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div><label className="block text-[11px] font-medium mb-1">Criterion *</label><input type="text" required value={accForm.criterionCode} onChange={(e) => setAccForm({ ...accForm, criterionCode: e.target.value })} placeholder="NAAC-C1" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Metric Title *</label><input type="text" required value={accForm.metricTitle} onChange={(e) => setAccForm({ ...accForm, metricTitle: e.target.value })} placeholder="Curriculum Enrichment" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Achieved Value</label><input type="text" value={accForm.achievedValue} onChange={(e) => setAccForm({ ...accForm, achievedValue: e.target.value })} placeholder="92%" className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <div><label className="block text-[11px] font-medium mb-1">Evidence URL</label><input type="url" value={accForm.evidenceUrl} onChange={(e) => setAccForm({ ...accForm, evidenceUrl: e.target.value })} placeholder="https://..." className="w-full px-2.5 py-1.5 text-xs border rounded-lg" /></div>
            <button type="submit" className="px-3 py-1.5 bg-[#168447] text-white text-xs font-medium rounded-lg">Submit Metric</button>
          </form>

          <div className="flex gap-1.5">
            {['', 'NAAC', 'NBA', 'NIRF', 'IQAC'].map((fw) => (
              <button key={fw || 'all'} type="button" onClick={() => setFrameworkFilter(fw)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${frameworkFilter === fw ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0]'}`}>
                {fw || 'All Frameworks'}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b font-semibold text-[#475569]">
                  <th className="p-3">Framework</th>
                  <th className="p-3">Criterion</th>
                  <th className="p-3">Metric</th>
                  <th className="p-3">Achieved</th>
                  <th className="p-3">Status</th>
                  {canVerify && <th className="p-3 text-right">IQAC Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {records.map((r) => (
                  <tr key={r._id}>
                    <td className="p-3 font-bold text-[#168447]">{r.framework}</td>
                    <td className="p-3 font-mono">{r.criterionCode}</td>
                    <td className="p-3 font-medium">{r.metricTitle}</td>
                    <td className="p-3">{r.achievedValue || '—'}</td>
                    <td className="p-3 capitalize">{r.status}</td>
                    {canVerify && (
                      <td className="p-3 text-right">
                        {r.status !== 'verified' && (
                          <button type="button" onClick={() => handleVerify(r._id)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white rounded">
                            <MdCheckCircle /> Verify
                          </button>
                        )}
                      </td>
                    )}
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
