import React, { useState } from 'react';
import { MdPersonAdd } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const mockStudents = [
  { id: 'S001', name: 'Arun Krishnan', department: 'CSE', batch: '2022-CSE-A', semester: '4', status: 'active' },
  { id: 'S002', name: 'Kavya Menon', department: 'CSE', batch: '2022-CSE-B', semester: '4', status: 'active' },
  { id: 'S003', name: 'Dinesh Babu', department: 'ECE', batch: '2021-ECE-A', semester: '6', status: 'active' },
  { id: 'S004', name: 'Sneha Rajan', department: 'MECH', batch: '2020-MECH-A', semester: '8', status: 'inactive' },
  { id: 'S005', name: 'Vikram Suresh', department: 'CSE', batch: '2023-CSE-A', semester: '2', status: 'active' },
];

export default function StudentList() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');

  const filtered = mockStudents.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'All' || s.department === deptFilter;
    const matchBatch = batchFilter === 'All' || s.batch === batchFilter;
    const matchSem = semFilter === 'All' || s.semester === semFilter;
    return matchSearch && matchDept && matchBatch && matchSem;
  });

  return (
    <div>
      <PageHeader
        title="Student List"
        actions={
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors">
            <MdPersonAdd className="text-base" />
            Add Student
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <SearchInput value={search} onChange={setSearch} placeholder="Search students…" />
        </div>
        {[
          { label: 'Department', value: deptFilter, set: setDeptFilter, options: ['All', 'CSE', 'ECE', 'MECH'] },
          { label: 'Batch', value: batchFilter, set: setBatchFilter, options: ['All', '2022-CSE-A', '2022-CSE-B', '2021-ECE-A', '2020-MECH-A', '2023-CSE-A'] },
          { label: 'Semester', value: semFilter, set: setSemFilter, options: ['All', '1', '2', '3', '4', '5', '6', '7', '8'] },
        ].map(({ label, value, set, options }) => (
          <select
            key={label}
            value={value}
            onChange={(e) => set(e.target.value)}
            aria-label={label}
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
              focus:outline-none focus:ring-2 focus:ring-[#168447]/30"
          >
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-3 text-left">Student ID</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Batch</th>
                <th className="px-4 py-3 text-left">Semester</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-[#64748B]">No students found.</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                    <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{s.id}</td>
                    <td className="px-4 py-2.5 font-medium text-[#243047]">{s.name}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.department}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.batch}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{s.semester}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-2.5">
                      <button className="text-xs text-[#168447] hover:underline">View</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        pagination={{ total: filtered.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPrevPage: false }}
        onPageChange={() => {}}
      />
    </div>
  );
}
