import React, { useEffect, useState } from 'react';
import { MdAccountBalanceWallet, MdPrint } from 'react-icons/md';
import api from '../../services/api.js';

export default function MyFees() {
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/accounts/ledgers')
      .then((res) => setLedgers(res?.data?.data?.ledgers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdAccountBalanceWallet className="text-[#168447]" />
            <span>My Fee Ledger & Receipts</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            View tuition/exam fee breakdown, concessions, pending dues, and official receipts
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] text-xs font-medium rounded-lg">
          <MdPrint /> Print
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-[#64748B]">Loading fee details...</div>
      ) : ledgers.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
          No fee ledger records assigned yet.
        </div>
      ) : (
        <div className="space-y-4">
          {ledgers.map((l) => (
            <div key={l._id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div><span className="text-[#64748B]">Total Fee:</span> <strong className="block text-sm">₹{l.totalFee?.toLocaleString()}</strong></div>
                <div><span className="text-[#64748B]">Concession:</span> <strong className="block text-sm text-blue-600">₹{l.concessionAmount?.toLocaleString()}</strong></div>
                <div><span className="text-[#64748B]">Paid:</span> <strong className="block text-sm text-[#168447]">₹{l.paidAmount?.toLocaleString()}</strong></div>
                <div><span className="text-[#64748B]">Pending Balance:</span> <strong className="block text-sm text-red-600">₹{l.balanceAmount?.toLocaleString()}</strong></div>
              </div>

              {(l.transactions || []).length > 0 && (
                <div className="border-t pt-3">
                  <div className="text-xs font-semibold text-[#243047] mb-2">Payment Receipts</div>
                  <div className="space-y-1.5 text-xs">
                    {l.transactions.map((tx) => (
                      <div key={tx._id} className="flex justify-between p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span><strong>{tx.receiptNumber}</strong> · {tx.paymentMode}</span>
                        <span className="font-semibold text-[#168447]">₹{tx.amount?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
