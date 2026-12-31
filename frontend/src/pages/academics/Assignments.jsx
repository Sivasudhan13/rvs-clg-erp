import React, { useEffect, useState } from 'react';
import { MdAdd, MdAssignment, MdCheckCircle, MdSend } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';
import api from '../../services/api.js';

export default function Assignments() {
  const { user } = useAuth();
  const isStaff = ['super_admin', 'admin', 'hod', 'faculty'].includes(user?.role);
  const isStudent = user?.role === 'student';

  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    course: '',
    dueDate: '',
    maxMarks: 10,
    description: '',
    attachmentUrl: '',
  });

  const [submitUrls, setSubmitUrls] = useState({});
  const [gradeInputs, setGradeInputs] = useState({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [assignRes, courseRes] = await Promise.all([
        portalService.getAssignments(),
        api.get('/courses').then((r) => r.data).catch(() => ({ data: { courses: [] } })),
      ]);
      setAssignments(assignRes?.data?.assignments || []);
      const coursePayload = courseRes?.data;
      const courseList = Array.isArray(coursePayload)
        ? coursePayload
        : coursePayload?.courses || courseRes?.courses || [];
      setCourses(courseList);
      if (courseList.length > 0 && !form.course) {
        setForm((prev) => ({ ...prev, course: courseList[0]._id }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load assignments');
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
    setSuccessMsg('');
    try {
      await portalService.createAssignment(form);
      setShowForm(false);
      setForm({
        title: '',
        course: courses[0]?._id || '',
        dueDate: '',
        maxMarks: 10,
        description: '',
        attachmentUrl: '',
      });
      setSuccessMsg('Assignment created successfully.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to create assignment');
    }
  };

  const handleStudentSubmit = async (assignmentId) => {
    const url = submitUrls[assignmentId];
    if (!url) return;
    setError('');
    setSuccessMsg('');
    try {
      await portalService.submitAssignment(assignmentId, { submissionUrl: url });
      setSuccessMsg('Assignment submitted successfully.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to submit assignment');
    }
  };

  const handleGrade = async (assignmentId, subId) => {
    const marks = gradeInputs[subId];
    if (marks === undefined || marks === '') return;
    setError('');
    setSuccessMsg('');
    try {
      await portalService.gradeAssignmentSubmission(assignmentId, subId, {
        marks: Number(marks),
      });
      setSuccessMsg('Submission graded successfully.');
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to grade submission');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B]">Assignments</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            {isStaff
              ? 'Create assignments and track student submissions'
              : 'View course assignments, submit links, and track grades'}
          </p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
          >
            <MdAdd className="text-lg" />
            <span>{showForm ? 'Close Form' : 'New Assignment'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">
          {successMsg}
        </div>
      )}

      {showForm && isStaff && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-[#243047]">Create New Assignment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#243047] mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Assignment 1 - Binary Search Trees"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Course *</label>
              <select
                required
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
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
              <label className="block text-xs font-medium text-[#243047] mb-1">Due Date *</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#243047] mb-1">Instructions</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Submission guidelines..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Max Marks</label>
              <input
                type="number"
                min={1}
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#168447] hover:bg-[#116638] text-white text-sm font-medium rounded-lg"
            >
              Publish Assignment
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-[#64748B] py-8 text-center">Loading assignments...</div>
      ) : assignments.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
          No assignments available yet.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div
              key={a._id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <MdAssignment className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B]">{a.title}</h3>
                    <div className="text-xs text-[#168447] font-medium">
                      {a.course?.code} — {a.course?.name}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-[#64748B] flex items-center gap-4">
                  <span>Max Marks: <strong>{a.maxMarks}</strong></span>
                  <span>
                    Due: <strong>{new Date(a.dueDate).toLocaleDateString()}</strong>
                  </span>
                </div>
              </div>

              {a.description && <p className="text-xs text-[#475569]">{a.description}</p>}

              {isStudent && (
                <div className="pt-2 border-t border-[#F1F5F9] flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={submitUrls[a._id] || ''}
                    onChange={(e) =>
                      setSubmitUrls((prev) => ({ ...prev, [a._id]: e.target.value }))
                    }
                    placeholder="Paste your Google Drive / GitHub submission link..."
                    className="flex-1 px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleStudentSubmit(a._id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-xs font-medium rounded-lg"
                  >
                    <MdSend className="text-sm" />
                    <span>Submit</span>
                  </button>
                </div>
              )}

              {isStaff && (
                <div className="pt-2 border-t border-[#F1F5F9] space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MdCheckCircle className="text-[#168447]" />
                      {a.submissions?.length || 0} submission(s) received
                    </span>
                  </div>
                  {(a.submissions || []).length > 0 && (
                    <div className="space-y-1.5 bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2E8F0]">
                      {a.submissions.map((sub) => (
                        <div key={sub._id} className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-medium text-[#1E293B]">
                              {sub.student?.rollNumber || 'Student'}
                            </span>{' '}
                            <a
                              href={sub.submissionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#168447] underline ml-1"
                            >
                              View Work
                            </a>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={a.maxMarks}
                              placeholder={sub.marks !== undefined ? String(sub.marks) : 'Marks'}
                              value={gradeInputs[sub._id] ?? ''}
                              onChange={(e) =>
                                setGradeInputs((p) => ({ ...p, [sub._id]: e.target.value }))
                              }
                              className="w-16 px-2 py-1 border border-[#E2E8F0] rounded text-xs bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleGrade(a._id, sub._id)}
                              className="px-2.5 py-1 bg-[#168447] text-white rounded text-xs"
                            >
                              {sub.status === 'graded' ? 'Update' : 'Grade'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
