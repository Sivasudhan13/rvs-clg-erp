import React, { useEffect, useState } from 'react';
import { MdAdd, MdAnnouncement, MdArchive } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';

const CATEGORIES = ['General', 'Academic', 'Examination', 'Placement', 'Event', 'Circular'];
const PUBLISHER_ROLES = [
  'super_admin',
  'admin',
  'management',
  'principal',
  'vice_principal',
  'dean',
  'hod',
  'coe_admin',
  'placement_officer',
];

export default function NoticeBoard() {
  const { user } = useAuth();
  const canPublish = PUBLISHER_ROLES.includes(user?.role);

  const [notices, setNotices] = useState([]);
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'General',
    targetRoles: ['all'],
  });

  const loadNotices = async () => {
    setLoading(true);
    try {
      const res = await portalService.getNotices(
        filterCategory ? { category: filterCategory } : {}
      );
      setNotices(res?.data?.notices || []);
    } catch (err) {
      setError(err?.message || 'Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCategory]);

  const handlePublish = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await portalService.createNotice(form);
      setForm({ title: '', content: '', category: 'General', targetRoles: ['all'] });
      setShowForm(false);
      await loadNotices();
    } catch (err) {
      setError(err?.message || 'Failed to publish notice');
    }
  };

  const handleArchive = async (id) => {
    try {
      await portalService.toggleArchiveNotice(id);
      setNotices((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError(err?.message || 'Failed to archive notice');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdAnnouncement className="text-[#168447]" />
            <span>Internal Notice Board</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Official college circulars, exam updates, academic announcements, and placement notices
          </p>
        </div>
        {canPublish && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdAdd className="text-lg" />
            <span>{showForm ? 'Close Form' : 'Publish Notice'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      {showForm && canPublish && (
        <form
          onSubmit={handlePublish}
          className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-[#243047]">Publish New Notice</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#243047] mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Notice headline..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Content *</label>
            <textarea
              rows={3}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write the full circular or notice details..."
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
            >
              Publish Notice
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCategory('')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
            filterCategory === ''
              ? 'bg-[#168447] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#475569]'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filterCategory === c
                ? 'bg-[#168447] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#475569]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="text-sm text-[#64748B] py-8 text-center">Loading notices...</div>
      ) : notices.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
          No notices published in this category.
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n._id} className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-[#168447]">
                    {n.category}
                  </span>
                  <h3 className="text-base font-semibold text-[#1E293B] mt-2">{n.title}</h3>
                </div>
                {canPublish && (
                  <button
                    type="button"
                    onClick={() => handleArchive(n._id)}
                    className="p-1.5 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F1F5F9] rounded-lg"
                    title="Archive notice"
                  >
                    <MdArchive className="text-lg" />
                  </button>
                )}
              </div>
              <p className="text-sm text-[#475569] mt-2 whitespace-pre-line">{n.content}</p>
              <div className="mt-3 pt-3 border-t border-[#F1F5F9] text-xs text-[#64748B] flex items-center justify-between">
                <span>
                  Published by {n.publishedBy?.firstName} {n.publishedBy?.lastName} (
                  {n.publishedBy?.role})
                </span>
                <span>{new Date(n.publishDate || n.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
