import React, { useEffect, useState } from 'react';
import { MdDownload, MdPrint, MdSearch } from 'react-icons/md';
import api from '../../services/api.js';

export default function ReportTablePage({ title, subtitle, endpoint, columns, filename }) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(endpoint)
      .then((res) => {
        const payload = res?.data?.data;
        setRows(Array.isArray(payload) ? payload : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [endpoint]);

  const filtered = rows.filter((row) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return columns.some((c) => {
      const val = c.exportValue ? c.exportValue(row) : row[c.key];
      return String(val ?? '').toLowerCase().includes(q);
    });
  });

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const headers = columns.map((c) => c.label);
    const dataRows = filtered.map((row) =>
      columns.map((c) => (c.exportValue ? c.exportValue(row) : row[c.key] ?? ''))
    );
    const csv = [headers, ...dataRows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename || 'report'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B]">{title}</h1>
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!filtered.length}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#168447] hover:bg-[#116638] disabled:opacity-50 text-white text-xs font-medium rounded-lg"
          >
            <MdDownload className="text-base" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#168447] text-[#243047] text-xs font-medium rounded-lg"
          >
            <MdPrint className="text-base" /> Print
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex items-center gap-2">
        <MdSearch className="text-[#64748B] text-lg" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search report records..."
          className="flex-1 text-xs focus:outline-none"
        />
        <span className="text-xs text-[#64748B]">{filtered.length} record(s)</span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading report...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">No matching records found.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                {columns.map((c) => (
                  <th key={c.key} className="p-3">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.map((row, idx) => (
                <tr key={row._id || idx} className="hover:bg-[#F8FAFC]/60">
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
