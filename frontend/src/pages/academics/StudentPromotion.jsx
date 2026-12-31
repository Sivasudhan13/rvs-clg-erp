import React, { useEffect, useState } from 'react';
import { MdArrowUpward } from 'react-icons/md';
import api from '../../services/api.js';

export default function StudentPromotion() {
  const [batches, setBatches] = useState([]);
  const [batchId, setBatchId] = useState('');
  const [targetSemester, setTargetSemester] = useState(2);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadBatches = () => {
    api
      .get('/batches')
      .then((res) => {
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        setBatches(list);
        if (list.length > 0 && !batchId) {
          setBatchId(list[0]._id);
          setTargetSemester(Math.min(8, Number(list[0].currentSemester || 1) + 1));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadBatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePromote = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/students/promote', { batchId, targetSemester: Number(targetSemester) });
      setMsg(res?.data?.message || 'Batch promoted successfully');
      loadBatches();
    } catch (err) {
      setError(err?.message || 'Failed to promote batch');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdArrowUpward className="text-[#168447]" />
          <span>Student Promotion</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Promote an entire batch to the next semester or mark final-year students as graduated
        </p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      <form onSubmit={handlePromote} className="bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-[#243047] mb-1">Select Batch</label>
          <select
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              const b = batches.find((x) => x._id === e.target.value);
              if (b) setTargetSemester(Number(b.currentSemester || 1) + 1);
            }}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            {batches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name} (Sem {b.currentSemester})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#243047] mb-1">Target Semester (9 = Graduate)</label>
          <input
            type="number"
            min={1}
            max={9}
            value={targetSemester}
            onChange={(e) => setTargetSemester(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !batchId}
          className="px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
        >
          {submitting ? 'Promoting...' : 'Promote Batch'}
        </button>
      </form>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
              <th className="p-3">Batch</th>
              <th className="p-3">Program</th>
              <th className="p-3">Current Semester</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {batches.map((b) => (
              <tr key={b._id}>
                <td className="p-3 font-medium text-[#1E293B]">{b.name}</td>
                <td className="p-3 text-[#64748B]">{b.program?.name || '—'}</td>
                <td className="p-3 font-semibold text-[#168447]">Semester {b.currentSemester}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
