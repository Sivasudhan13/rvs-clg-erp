import React, { useEffect, useState } from 'react';
import { MdAccountBalance, MdDownload, MdPayment, MdPrint } from 'react-icons/md';
import api from '../../services/api.js';

export default function FeeLedger() {
  const [summary, setSummary] = useState(null);
  const [ledgers, setLedgers] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({ amount: '', paymentMode: 'Cash', referenceNumber: '', remarks: '' });
  const [receiptModal, setReceiptModal] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [sumRes, ledRes] = await Promise.all([
        api.get('/accounts/summary'),
        api.get('/accounts/ledgers', { params: filterStatus ? { status: filterStatus } : {} }),
      ]);
      setSummary(sumRes?.data?.data || null);
      setLedgers(ledRes?.data?.data?.ledgers || []);
    } catch (err) {
      setError(err?.message || 'Failed to load fee ledgers');
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!payModal) return;
    setError('');
    setMsg('');
    try {
      const res = await api.post(`/accounts/ledgers/${payModal._id}/pay`, payForm);
      const updated = res?.data?.data?.ledger;
      const latestTx = updated?.transactions?.[updated.transactions.length - 1];
      setReceiptModal({ ledger: payModal, tx: latestTx });
      setPayModal(null);
      setPayForm({ amount: '', paymentMode: 'Cash', referenceNumber: '', remarks: '' });
      setMsg(res?.data?.message || 'Payment recorded.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to record payment');
    }
  };

  const handleExportCSV = () => {
    if (!ledgers.length) return;
    const headers = ['Roll No', 'Student', 'Total Fee', 'Concession', 'Paid', 'Balance', 'Status'];
    const rows = ledgers.map((l) => [
      l.student?.rollNumber || '',
      `${l.student?.user?.firstName || ''} ${l.student?.user?.lastName || ''}`,
      l.totalFee,
      l.concessionAmount,
      l.paidAmount,
      l.balanceAmount,
      l.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rvs-fee-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdAccountBalance className="text-[#168447]" />
            <span>Accounts & Student Fee Ledger</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Offline Fee Collection (Cash / Cheque / DD / Bank Transfer / UPI Ref) & Printable Receipts
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#168447] text-xs font-medium rounded-lg"
        >
          <MdDownload className="text-base" /> Export Ledger CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Total Expected</div>
          <div className="text-xl font-bold text-[#1E293B] mt-1">₹{(summary?.totalExpected || 0).toLocaleString()}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Scholarships / Concessions</div>
          <div className="text-xl font-bold text-blue-600 mt-1">₹{(summary?.totalConcession || 0).toLocaleString()}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Total Collected</div>
          <div className="text-xl font-bold text-[#168447] mt-1">₹{(summary?.totalCollected || 0).toLocaleString()}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Pending Dues</div>
          <div className="text-xl font-bold text-red-600 mt-1">₹{(summary?.totalPending || 0).toLocaleString()}</div>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">{msg}</div>}

      {/* Filter Pills */}
      <div className="flex gap-1.5">
        {['', 'pending', 'partial', 'paid'].map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
              filterStatus === st ? 'bg-[#168447] text-white' : 'bg-white border border-[#E2E8F0] text-[#475569]'
            }`}
          >
            {st || 'All Ledgers'}
          </button>
        ))}
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
        {ledgers.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">No fee ledgers found.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-semibold text-[#475569]">
                <th className="p-3">Student</th>
                <th className="p-3">Total Fee</th>
                <th className="p-3">Concession</th>
                <th className="p-3">Paid</th>
                <th className="p-3">Balance</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {ledgers.map((l) => (
                <tr key={l._id}>
                  <td className="p-3">
                    <div className="font-semibold text-[#1E293B]">
                      {l.student?.user?.firstName} {l.student?.user?.lastName}
                    </div>
                    <div className="text-[11px] text-[#64748B]">{l.student?.rollNumber} · {l.student?.batch?.name}</div>
                  </td>
                  <td className="p-3">₹{l.totalFee?.toLocaleString()}</td>
                  <td className="p-3 text-blue-600">₹{l.concessionAmount?.toLocaleString()}</td>
                  <td className="p-3 text-[#168447] font-semibold">₹{l.paidAmount?.toLocaleString()}</td>
                  <td className="p-3 text-red-600 font-semibold">₹{l.balanceAmount?.toLocaleString()}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                      l.status === 'paid' ? 'bg-emerald-50 text-[#168447]' :
                      l.status === 'partial' ? 'bg-blue-50 text-blue-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1">
                    {l.balanceAmount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayModal(l);
                          setPayForm({ amount: String(l.balanceAmount), paymentMode: 'Cash', referenceNumber: '', remarks: '' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#168447] text-white rounded"
                      >
                        <MdPayment /> Collect Fee
                      </button>
                    )}
                    {l.transactions?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setReceiptModal({ ledger: l, tx: l.transactions[l.transactions.length - 1] })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded"
                      >
                        <MdPrint /> Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Record Manual Payment Modal */}
      {payModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form onSubmit={handlePay} className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#1E293B]">Record Manual Fee Payment</h3>
            <div className="text-xs text-[#64748B]">
              Student: <strong>{payModal.student?.user?.firstName} {payModal.student?.user?.lastName}</strong> · Balance: <strong>₹{payModal.balanceAmount}</strong>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">Amount (₹) *</label>
                <input type="number" required min={1} max={payModal.balanceAmount} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">Payment Mode</label>
                <select value={payForm.paymentMode} onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white">
                  {['Cash', 'Cheque', 'DD', 'Bank Transfer', 'UPI Ref'].map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">Reference / Cheque / DD No</label>
                <input type="text" value={payForm.referenceNumber} onChange={(e) => setPayForm({ ...payForm, referenceNumber: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayModal(null)} className="px-4 py-2 text-xs border border-[#E2E8F0] rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs bg-[#168447] text-white font-medium rounded-lg">Save & Generate Receipt</button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl border-2 border-[#243047]">
            <div className="text-center border-b pb-3">
              <div className="text-sm font-bold text-[#1E293B]">RVS COLLEGE OF ENGINEERING AND TECHNOLOGY</div>
              <div className="text-[11px] text-[#64748B]">SET Campus, Coimbatore · Official Fee Receipt</div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div><strong>Receipt No:</strong> {receiptModal.tx?.receiptNumber}</div>
              <div><strong>Student:</strong> {receiptModal.ledger?.student?.user?.firstName} {receiptModal.ledger?.student?.user?.lastName} ({receiptModal.ledger?.student?.rollNumber})</div>
              <div><strong>Amount Paid:</strong> <span className="text-[#168447] font-bold">₹{receiptModal.tx?.amount?.toLocaleString()}</span></div>
              <div><strong>Payment Mode:</strong> {receiptModal.tx?.paymentMode} {receiptModal.tx?.referenceNumber ? `(${receiptModal.tx.referenceNumber})` : ''}</div>
              <div><strong>Date:</strong> {receiptModal.tx?.paymentDate ? new Date(receiptModal.tx.paymentDate).toLocaleDateString() : ''}</div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => window.print()} className="px-4 py-2 text-xs bg-[#168447] text-white rounded-lg">Print Receipt</button>
              <button type="button" onClick={() => setReceiptModal(null)} className="px-4 py-2 text-xs border border-[#E2E8F0] rounded-lg">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
