import React, { useEffect, useState } from 'react';
import { MdAdd } from 'react-icons/md';
import api from '../../services/api.js';

export default function CrudResourcePage({
  title,
  subtitle,
  endpoint,
  dataKey,
  columns,
  fields,
  canCreate = true,
}) {
  const [rows, setRows] = useState([]);
  const [optionsMap, setOptionsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      const payload = res?.data?.data;
      const list = Array.isArray(payload) ? payload : payload?.[dataKey] || [];
      setRows(list);
    } catch (err) {
      setError(err?.message || `Failed to load ${title}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Load select options for any field with optionsEndpoint
    fields
      .filter((f) => f.optionsEndpoint)
      .forEach((f) => {
        api
          .get(f.optionsEndpoint)
          .then((res) => {
            const payload = res?.data?.data;
            const list = Array.isArray(payload) ? payload : payload?.[f.optionsKey] || [];
            setOptionsMap((prev) => ({ ...prev, [f.name]: list }));
          })
          .catch(() => {});
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(endpoint, form);
      setForm({});
      setShowForm(false);
      setSuccess(`${title} record created successfully.`);
      await loadData();
    } catch (err) {
      setError(err?.message || `Failed to create ${title}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B]">{title}</h1>
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdAdd className="text-lg" />
            <span>{showForm ? 'Close' : `Add ${title}`}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map((f) => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-[#243047] mb-1">
                  {f.label} {f.required && <span className="text-red-500">*</span>}
                </label>
                {f.type === 'select' ? (
                  <select
                    required={f.required}
                    value={form[f.name] || ''}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value="">Select {f.label}</option>
                    {(f.options || optionsMap[f.name] || []).map((opt) => {
                      const val = typeof opt === 'string' ? opt : opt._id;
                      const lbl =
                        typeof opt === 'string'
                          ? opt
                          : f.optionLabel
                          ? f.optionLabel(opt)
                          : opt.name || opt.code;
                      return (
                        <option key={val} value={val}>
                          {lbl}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type={f.type || 'text'}
                    required={f.required}
                    value={form[f.name] || ''}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    placeholder={f.placeholder || ''}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">No records found.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                {columns.map((c) => (
                  <th key={c.key} className="p-3">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {rows.map((row) => (
                <tr key={row._id} className="hover:bg-[#F8FAFC]/60">
                  {columns.map((c) => (
                    <td key={c.key} className="p-3 text-[#1E293B]">
                      {c.render ? c.render(row) : row[c.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
