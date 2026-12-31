import React, { useEffect, useState } from 'react';
import CrudResourcePage from '../../components/common/CrudResourcePage.jsx';
import api from '../../services/api.js';

export default function Batches() {
  const [batches, setBatches] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [advisorId, setAdvisorId] = useState('');
  const [tutorId, setTutorId] = useState('');
  const [coordId, setCoordId] = useState('');
  const [coordTitle, setCoordTitle] = useState('Attendance Coordinator');
  const [msg, setMsg] = useState('');

  const loadMeta = () => {
    Promise.all([
      api.get('/batches').then((r) => r.data?.data || []),
      api.get('/academics/faculty?limit=100').then((r) => r.data?.data || []),
    ]).then(([b, f]) => {
      const bl = Array.isArray(b) ? b : [];
      const fl = Array.isArray(f) ? f : [];
      setBatches(bl);
      setFacultyList(fl);
      if (bl[0] && !selectedBatch) setSelectedBatch(bl[0]._id);
    });
  };

  useEffect(() => {
    loadMeta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssignRoles = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setMsg('');
    await api.patch(`/batches/${selectedBatch}/class-roles`, {
      classAdvisor: advisorId || undefined,
      tutors: tutorId ? [tutorId] : [],
      coordinators: coordId ? [{ faculty: coordId, roleTitle: coordTitle }] : [],
    });
    setMsg('Class Advisor, Tutor & Coordinator assigned to batch.');
    loadMeta();
  };

  return (
    <div className="space-y-6">
      <CrudResourcePage
        title="Batches & Academic Terms"
        subtitle="Manage student batches, active semesters, and Class Advisor / Tutor / Coordinator assignments"
        endpoint="/batches"
        dataKey="batches"
        columns={[
          { key: 'name', label: 'Batch Name' },
          { key: 'program', label: 'Program', render: (r) => r.program?.name || '—' },
          { key: 'currentSemester', label: 'Current Sem' },
          {
            key: 'classAdvisor',
            label: 'Class Advisor',
            render: (r) =>
              r.classAdvisor?.user
                ? `${r.classAdvisor.user.firstName} ${r.classAdvisor.user.lastName}`
                : '—',
          },
          {
            key: 'tutors',
            label: 'Tutor(s)',
            render: (r) =>
              (r.tutors || [])
                .map((t) => `${t.user?.firstName || ''} ${t.user?.lastName || ''}`.trim())
                .filter(Boolean)
                .join(', ') || '—',
          },
          {
            key: 'coordinators',
            label: 'Coordinator(s)',
            render: (r) =>
              (r.coordinators || [])
                .map(
                  (c) =>
                    `${c.faculty?.user?.firstName || ''} (${c.roleTitle || 'Coordinator'})`
                )
                .join(', ') || '—',
          },
        ]}
        fields={[
          { name: 'name', label: 'Batch Name', required: true, placeholder: '2024-2028 CSE-A' },
          {
            name: 'program',
            label: 'Program',
            type: 'select',
            required: true,
            optionsEndpoint: '/programs',
            optionsKey: 'programs',
          },
          {
            name: 'academicYear',
            label: 'Academic Year',
            type: 'select',
            required: true,
            optionsEndpoint: '/academic-years',
            optionsKey: 'academicYears',
          },
          { name: 'startYear', label: 'Start Year', type: 'number', required: true, placeholder: '2024' },
          { name: 'endYear', label: 'End Year', type: 'number', required: true, placeholder: '2028' },
          { name: 'currentSemester', label: 'Current Semester', type: 'number', placeholder: '1' },
        ]}
      />

      {/* Assign Advisor / Tutor / Coordinator Panel */}
      <form
        onSubmit={handleAssignRoles}
        className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
      >
        <h2 className="text-sm font-semibold text-[#1E293B]">
          Assign Class Advisor, Tutor & Coordinator
        </h2>
        {msg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-3 py-2">
            {msg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Batch</label>
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              {batches.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Class Advisor</label>
            <select
              value={advisorId}
              onChange={(e) => setAdvisorId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="">Select Advisor</option>
              {facultyList.map((f) => (
                <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Class Tutor</label>
            <select
              value={tutorId}
              onChange={(e) => setTutorId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="">Select Tutor</option>
              {facultyList.map((f) => (
                <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Coordinator</label>
            <select
              value={coordId}
              onChange={(e) => setCoordId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="">Select Coordinator</option>
              {facultyList.map((f) => (
                <option key={f._id} value={f._id}>{f.user?.firstName} {f.user?.lastName}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={coordTitle}
              onChange={(e) => setCoordTitle(e.target.value)}
              placeholder="Role Title"
              className="flex-1 px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
