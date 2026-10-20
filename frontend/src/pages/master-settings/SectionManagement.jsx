import React from 'react';
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { useToast } from '../../hooks/useToast.jsx';

const sampleSections = [
  { id: '1', name: 'Section A', department: 'CSE', strength: 60, status: 'active' },
  { id: '2', name: 'Section B', department: 'CSE', strength: 58, status: 'active' },
  { id: '3', name: 'Section A', department: 'ECE', strength: 55, status: 'active' },
  { id: '4', name: 'Section A', department: 'MECH', strength: 62, status: 'inactive' },
];

export default function SectionManagement() {
  const { toast } = useToast();

  const comingSoon = () => toast.warning('Section Management is coming in Phase 5');

  return (
    <div>
      <PageHeader
        title="Section Management"
        subtitle="Manage academic sections"
        actions={
          <button
            onClick={comingSoon}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-[#168447] text-white
              rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdAdd className="text-base" />
            Add Section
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
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Strength</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sampleSections.map((sec, i) => (
                <tr
                  key={sec.id}
                  className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors"
                >
                  <td className="px-4 py-2.5 text-[#64748B]">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-[#243047]">{sec.name}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{sec.department}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{sec.strength}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={sec.status} />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={comingSoon}
                        className="p-1.5 text-[#64748B] hover:text-[#168447] rounded transition-colors"
                        title="Edit"
                      >
                        <MdEdit className="text-base" />
                      </button>
                      <button
                        onClick={comingSoon}
                        className="p-1.5 text-[#64748B] hover:text-[#DC2626] rounded transition-colors"
                        title="Delete"
                      >
                        <MdDelete className="text-base" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
