import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPersonAdd } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import api from '../../services/api.js';

export default function FacultyDirectory() {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/academics/faculty?limit=100')
      .then((res) => setFaculty(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Faculty Directory"
        actions={
          <button
            onClick={() => navigate('/master-settings/create-staff?role=faculty')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdPersonAdd className="text-base" />
            Add Faculty
          </button>
        }
      />

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Employee ID</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Designation</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-[#64748B]">Loading faculty...</td></tr>
              ) : faculty.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-[#64748B]">No faculty records found. Click Add Faculty to create one.</td></tr>
              ) : (
                faculty.map((f, i) => (
                  <tr key={f._id || f.facultyId} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                    <td className="px-4 py-2.5 text-[#64748B]">{i + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-[#243047]">
                      {f.user ? `${f.user.firstName} ${f.user.lastName}` : f.facultyId}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{f.facultyId}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{f.department?.code || f.department?.name || '—'}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{f.user?.designation || f.specialization || 'Faculty'}</td>
                    <td className="px-4 py-2.5"><StatusBadge status="active" /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
