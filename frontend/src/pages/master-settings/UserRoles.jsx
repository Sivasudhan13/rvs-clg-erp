import React, { useEffect, useState } from 'react';
import { MdManageAccounts, MdSave } from 'react-icons/md';
import api from '../../services/api.js';

const ALL_ROLES = [
  { role: 'super_admin', label: 'Super Admin', portal: 'admin' },
  { role: 'admin', label: 'Admin', portal: 'admin' },
  { role: 'management', label: 'Management', portal: 'admin' },
  { role: 'principal', label: 'Principal', portal: 'admin' },
  { role: 'vice_principal', label: 'Vice Principal', portal: 'admin' },
  { role: 'dean', label: 'Dean', portal: 'admin' },
  { role: 'hod', label: 'HOD', portal: 'staff' },
  { role: 'faculty', label: 'Faculty', portal: 'staff' },
  { role: 'academic_coordinator', label: 'Academic Coordinator', portal: 'staff' },
  { role: 'coe_admin', label: 'COE Admin', portal: 'timetable' },
  { role: 'accounts_admin', label: 'Accounts Admin', portal: 'accounts' },
  { role: 'admission_admin', label: 'Admission Admin', portal: 'accounts' },
  { role: 'placement_officer', label: 'Placement Officer', portal: 'placement' },
  { role: 'training_officer', label: 'Training Officer', portal: 'placement' },
  { role: 'librarian', label: 'Librarian', portal: 'placement' },
  { role: 'hr_admin', label: 'HR Admin', portal: 'admin' },
  { role: 'inventory_admin', label: 'Inventory Admin', portal: 'placement' },
  { role: 'lab_incharge', label: 'Lab In-charge', portal: 'staff' },
  { role: 'student', label: 'Student', portal: 'student' },
  { role: 'parent', label: 'Parent', portal: 'parent' },
];

const MODULES = ['users', 'academics', 'attendance', 'marks', 'timetable', 'certificates', 'notices', 'reports'];
const ACTIONS = ['create', 'read', 'update', 'delete', 'approve', 'reject', 'export', 'import', 'print', 'publish'];

export default function UserRoles() {
  const [selectedRole, setSelectedRole] = useState(ALL_ROLES[0]);
  const [savedConfigs, setSavedConfigs] = useState({});
  const [matrix, setMatrix] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api
      .get('/role-permissions')
      .then((res) => {
        const list = res?.data?.data?.roles || [];
        const map = {};
        for (const item of list) {
          map[item.role] = item.permissions || [];
        }
        setSavedConfigs(map);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const perms = savedConfigs[selectedRole.role] || [];
    const next = {};
    for (const mod of MODULES) {
      const found = perms.find((p) => p.module === mod);
      next[mod] = found ? [...found.actions] : ['read'];
    }
    setMatrix(next);
    setMsg('');
  }, [selectedRole, savedConfigs]);

  const toggleAction = (mod, action) => {
    setMatrix((prev) => {
      const current = prev[mod] || [];
      const exists = current.includes(action);
      return {
        ...prev,
        [mod]: exists ? current.filter((a) => a !== action) : [...current, action],
      };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const permissions = MODULES.map((mod) => ({
        module: mod,
        actions: matrix[mod] || [],
      }));
      await api.put(`/role-permissions/${selectedRole.role}`, {
        label: selectedRole.label,
        portal: selectedRole.portal,
        permissions,
      });
      setSavedConfigs((prev) => ({ ...prev, [selectedRole.role]: permissions }));
      setMsg(`Saved permissions for ${selectedRole.label}`);
    } catch (err) {
      setMsg(err?.message || 'Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdManageAccounts className="text-[#168447]" />
            <span>Users Role & Permission Matrix</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Configure module-level and action-level RBAC permissions across all 20 college roles
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
        >
          <MdSave />
          <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
        </button>
      </div>

      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg px-4 py-2.5">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Role List */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-1 max-h-[540px] overflow-y-auto">
          {ALL_ROLES.map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => setSelectedRole(r)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between ${
                selectedRole.role === r.role
                  ? 'bg-[#168447] text-white'
                  : 'text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              <span>{r.label}</span>
              <span className="text-[10px] opacity-75 uppercase">{r.portal}</span>
            </button>
          ))}
        </div>

        {/* Permission Matrix */}
        <div className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                <th className="p-3">Module</th>
                {ACTIONS.map((a) => (
                  <th key={a} className="p-2 text-center capitalize">
                    {a}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {MODULES.map((mod) => (
                <tr key={mod}>
                  <td className="p-3 font-semibold text-[#1E293B] capitalize">{mod}</td>
                  {ACTIONS.map((action) => {
                    const checked = (matrix[mod] || []).includes(action);
                    return (
                      <td key={action} className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAction(mod, action)}
                          className="accent-[#168447] w-4 h-4 cursor-pointer"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
