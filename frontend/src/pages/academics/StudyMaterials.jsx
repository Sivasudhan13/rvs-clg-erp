import React, { useEffect, useState } from 'react';
import {
  MdAdd,
  MdDelete,
  MdMenuBook,
  MdOndemandVideo,
  MdOpenInNew,
  MdLink,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';
import api from '../../services/api.js';

export default function StudyMaterials() {
  const { user } = useAuth();
  const isStaff = ['super_admin', 'admin', 'hod', 'faculty'].includes(user?.role);

  const [materials, setMaterials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [filterCourse, setFilterCourse] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    type: 'note',
    course: '',
    unit: 'Unit 1',
    url: '',
    description: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [matRes, courseRes] = await Promise.all([
        portalService.getStudyMaterials(),
        api.get('/courses').then((r) => r.data).catch(() => ({ data: { courses: [] } })),
      ]);
      setMaterials(matRes?.data?.materials || []);
      const coursePayload = courseRes?.data;
      const courseList = Array.isArray(coursePayload)
        ? coursePayload
        : coursePayload?.courses || courseRes?.courses || [];
      setCourses(courseList);
      if (courseList.length > 0 && !form.course) {
        setForm((prev) => ({ ...prev, course: courseList[0]._id }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load study materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await portalService.createStudyMaterial(form);
      setForm({
        title: '',
        type: 'note',
        course: courses[0]?._id || '',
        unit: 'Unit 1',
        url: '',
        description: '',
      });
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to add study material');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await portalService.deleteStudyMaterial(id);
      setMaterials((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err?.message || 'Failed to delete item');
    }
  };

  const filtered = materials.filter((m) => {
    if (filterType !== 'all' && m.type !== filterType) return false;
    if (filterCourse && m.course?._id !== filterCourse) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B]">Notes & Faculty Video Links</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Unit-wise lecture notes, reference links, and faculty video lectures
          </p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg transition-colors"
          >
            <MdAdd className="text-lg" />
            <span>{showForm ? 'Close Form' : 'Upload Note / Video Link'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      {showForm && isStaff && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-[#243047]">Add Study Material or Video Link</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Unit 1 - Trees & Graphs Lecture"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#168447]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Type *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:border-[#168447]"
              >
                <option value="note">Lecture Notes / PDF</option>
                <option value="video">Faculty Video Link</option>
                <option value="reference">Reference Link</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Course *</label>
              <select
                required
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:border-[#168447]"
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Unit</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="Unit 1"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#168447]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#243047] mb-1">
                URL (Google Drive / YouTube / PDF Link) *
              </label>
              <input
                type="url"
                required
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#168447]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Topics covered..."
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#168447]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
            >
              {submitting ? 'Saving...' : 'Publish Material'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white border border-[#E2E8F0] rounded-xl p-3">
        <div className="flex gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'note', label: 'Notes' },
            { id: 'video', label: 'Faculty Videos' },
            { id: 'reference', label: 'References' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterType === tab.id
                  ? 'bg-[#168447] text-white'
                  : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#E2E8F0]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <select
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          className="ml-auto px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.code} - {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="text-sm text-[#64748B] py-8 text-center">Loading study materials...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
          No notes or video links published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isVideo = item.type === 'video';
            const Icon = isVideo ? MdOndemandVideo : item.type === 'reference' ? MdLink : MdMenuBook;
            return (
              <div
                key={item._id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between hover:shadow-sm transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                        isVideo
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-emerald-50 text-[#168447]'
                      }`}
                    >
                      <Icon className="text-sm" />
                      {isVideo ? 'Faculty Video' : item.type === 'reference' ? 'Reference' : 'Notes'}
                    </span>
                    <span className="text-[11px] text-[#64748B] font-medium">{item.unit}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#1E293B] mt-3">{item.title}</h3>
                  <p className="text-xs text-[#168447] font-medium mt-1">
                    {item.course?.code} — {item.course?.name}
                  </p>
                  {item.description && (
                    <p className="text-xs text-[#64748B] mt-2 line-clamp-2">{item.description}</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                  <span className="text-[11px] text-[#64748B]">
                    By {item.uploadedBy?.firstName} {item.uploadedBy?.lastName}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#168447] text-[#243047] hover:text-white text-xs font-medium border border-[#E2E8F0] transition-colors"
                    >
                      <span>{isVideo ? 'Watch' : 'Open'}</span>
                      <MdOpenInNew className="text-xs" />
                    </a>
                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        title="Delete"
                      >
                        <MdDelete className="text-base" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
