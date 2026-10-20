import React, { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import { MdDownload, MdHistory } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Modal from '../../components/common/Modal.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import api from '../../services/api.js';

const ACTION_OPTIONS = [
  '', 'LOGIN', 'LOGOUT', 'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
  'TOGGLE_STATUS', 'UPDATE_ROLE', 'RESET_CREDENTIALS', 'UPLOAD_PHOTO',
];

export default function UserAudits() {
  const { toast } = useToast();

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;

  const [actionFilter, setActionFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit };
      if (actionFilter) params.action = actionFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await api.get('/audit-logs', { params });
      setLogs(res.data?.data ?? []);
      setTotal(res.data?.pagination?.total ?? 0);
    } catch (err) {
      setError(err?.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, actionFilter, startDate, endDate]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleExportCSV = () => {
    if (!logs.length) {
      toast.warning('No data to export.');
      return;
    }
    const headers = ['Timestamp', 'Action', 'Performed By', 'Entity', 'Entity ID'];
    const rows = logs.map((l) => [
      l.createdAt ? dayjs(l.createdAt).format('DD MMM YYYY HH:mm') : '',
      l.action ?? '',
      l.performedBy ? `${l.performedBy.firstName} ${l.performedBy.lastName}` : '',
      l.entity ?? '',
      l.entityId ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${dayjs().format('YYYYMMDD-HHmm')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully.');
  };

  const pagination = {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page < Math.ceil(total / limit),
    hasPrevPage: page > 1,
  };

  return (
    <div>
      <PageHeader
        title="User Audit Logs"
        subtitle="Track all system activity"
        actions={
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-[#E2E8F0]
              text-[#243047] rounded-lg hover:bg-[#F5F7F8] transition-colors"
          >
            <MdDownload className="text-base" />
            Export CSV
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
        >
          <option value="">All Actions</option>
          {ACTION_OPTIONS.filter(Boolean).map((a) => (
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <input
          type="date"
          value={startDate}
          onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
          placeholder="Start date"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]"
          placeholder="End date"
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchLogs} />
      ) : loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={MdHistory}
          title="No audit logs found"
          description="Try adjusting your filters."
        />
      ) : (
        <>
          <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F5F7F8] text-[#64748B] text-xs font-medium">
                    <th className="px-4 py-2.5 text-left">Timestamp</th>
                    <th className="px-4 py-2.5 text-left">Action</th>
                    <th className="px-4 py-2.5 text-left">Performed By</th>
                    <th className="px-4 py-2.5 text-left">Entity</th>
                    <th className="px-4 py-2.5 text-left">Entity ID</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-t border-[#E2E8F0] hover:bg-[#F5F7F8] transition-colors cursor-pointer"
                      onClick={() => setSelectedLog(log)}
                    >
                      <td className="px-4 py-2.5 text-[#64748B] whitespace-nowrap">
                        {log.createdAt ? dayjs(log.createdAt).format('DD MMM YYYY HH:mm') : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-[#243047] font-medium">
                        {log.action ?? '—'}
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">
                        {log.performedBy
                          ? `${log.performedBy.firstName} ${log.performedBy.lastName}`
                          : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-[#64748B]">{log.entity ?? '—'}</td>
                      <td className="px-4 py-2.5 text-[#64748B] font-mono text-xs">
                        {log.entityId ? String(log.entityId).slice(-8) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Log Detail Modal */}
      <Modal
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title={`Audit Log — ${selectedLog?.action ?? ''}`}
        size="lg"
      >
        {selectedLog && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-medium text-[#64748B]">Timestamp</span>
                <p className="text-[#243047]">{dayjs(selectedLog.createdAt).format('DD MMM YYYY HH:mm:ss')}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-[#64748B]">Performed By</span>
                <p className="text-[#243047]">
                  {selectedLog.performedBy
                    ? `${selectedLog.performedBy.firstName} ${selectedLog.performedBy.lastName} (${selectedLog.performedBy.email})`
                    : '—'}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-[#64748B]">Entity</span>
                <p className="text-[#243047]">{selectedLog.entity ?? '—'}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-[#64748B]">Entity ID</span>
                <p className="text-[#243047] font-mono text-xs">{selectedLog.entityId ?? '—'}</p>
              </div>
            </div>

            {(selectedLog.oldData || selectedLog.newData) && (
              <div>
                <span className="text-xs font-medium text-[#64748B] block mb-1.5">Changes</span>
                <pre className="bg-[#F5F7F8] border border-[#E2E8F0] rounded p-3 text-xs text-[#243047] overflow-auto max-h-60 font-mono">
                  {JSON.stringify(
                    { oldData: selectedLog.oldData, newData: selectedLog.newData },
                    null,
                    2
                  )}
                </pre>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
