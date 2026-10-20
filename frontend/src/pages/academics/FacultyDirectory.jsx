import React from 'react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

const mockFaculty = [
  { name: 'Dr. Ramesh Kumar', empId: 'EMP001', department: 'CSE', designation: 'Associate Professor', status: 'active' },
  { name: 'Prof. Priya Nair', empId: 'EMP002', department: 'CSE', designation: 'Professor & HOD', status: 'active' },
  { name: 'Dr. Suresh Babu', empId: 'EMP003', department: 'ECE', designation: 'Professor', status: 'active' },
  { name: 'Ms. Anjali Singh', empId: 'EMP004', department: 'CSE', designation: 'Assistant Professor', status: 'inactive' },
  { name: 'Dr. Anand Kumar', empId: 'EMP005', department: 'MECH', designation: 'Professor & HOD', status: 'active' },
];

export default function FacultyDirectory() {
  return (
    <div>
      <PageHeader title="Faculty Directory" />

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
              {mockFaculty.map((f, i) => (
                <tr key={f.empId} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                  <td className="px-4 py-2.5 text-[#64748B]">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-[#243047]">{f.name}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{f.empId}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{f.department}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{f.designation}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={f.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
