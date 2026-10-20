import React, { useState } from 'react';
import { MdAdd, MdEdit, MdClose } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

const initialDepts = [
  { id: 1, name: 'Computer Science and Engineering', code: 'CSE', hod: 'Dr. Priya Nair', status: 'active' },
  { id: 2, name: 'Electronics and Communication Engineering', code: 'ECE', hod: 'Dr. Suresh Babu', status: 'active' },
  { id: 3, name: 'Mechanical Engineering', code: 'MECH', hod: 'Dr. Anand Kumar', status: 'active' },
];

export default function Departments() {
  const [departments, setDepartments] = useState(initialDepts);
  const [showModal, setShowModal] = useState(false);
  const [newDept, setNewDept] = useState({ name: '', code: '' });
  const [modalError, setModalError] = useState('');

  const handleAdd = () => {
    if (!newDept.name.trim() || !newDept.code.trim()) {
      setModalError('Name and Code are required.');
      return;
    }
    setDepartments((prev) => [
      ...prev,
      { id: Date.now(), name: newDept.name, code: newDept.code.toUpperCase(), hod: '—', status: 'active' },
    ]);
    setNewDept({ name: '', code: '' });
    setModalError('');
    setShowModal(false);
  };

  return (
    <div>
      <PageHeader
        title="Departments"
        actions={
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdAdd className="text-base" />
            Add Department
          </button>
        }
      />

      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Department Name</th>
                <th className="px-4 py-3 text-left">Code</th>
                <th className="px-4 py-3 text-left">HOD</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept, i) => (
                <tr key={dept.id} className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors">
                  <td className="px-4 py-2.5 text-[#64748B]">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-[#243047]">{dept.name}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{dept.code}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{dept.hod}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={dept.status} /></td>
                  <td className="px-4 py-2.5">
                    <button className="p-1 text-[#64748B] hover:text-[#168447] rounded transition-colors" title="Edit">
                      <MdEdit className="text-base" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Department Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#243047]">Add Department</h3>
              <button onClick={() => { setShowModal(false); setModalError(''); }} className="text-[#64748B] hover:text-[#243047]">
                <MdClose className="text-xl" />
              </button>
            </div>

            {modalError && (
              <p className="text-xs text-red-600 mb-3">{modalError}</p>
            )}

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-medium text-[#64748B] mb-1">
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newDept.name}
                  onChange={(e) => setNewDept((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
                  placeholder="e.g. Information Technology"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] mb-1">
                  Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newDept.code}
                  onChange={(e) => setNewDept((p) => ({ ...p, code: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
                  placeholder="e.g. IT"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setShowModal(false); setModalError(''); }}
                className="px-4 py-2 text-sm bg-gray-100 text-[#64748B] rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="px-4 py-2 text-sm bg-[#168447] text-white rounded-lg hover:bg-[#116638] transition-colors"
              >
                Add Department
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
