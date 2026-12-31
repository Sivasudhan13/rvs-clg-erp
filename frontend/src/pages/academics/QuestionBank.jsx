import React, { useEffect, useState } from 'react';
import { MdAdd, MdDelete, MdPrint, MdQuiz } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';
import * as portalService from '../../services/portalService.js';

const EXAM_TYPES = ['IAT-1', 'IAT-2', 'Model', 'ESE'];
const PARTS = ['Part A (2 Marks)', 'Part B (13 Marks)', 'Part C (15 Marks)'];
const BLOOMS = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'];

export default function QuestionBank() {
  const { user } = useAuth();
  const isStaff = ['super_admin', 'admin', 'hod', 'faculty', 'coe_admin'].includes(user?.role);

  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filterExam, setFilterExam] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    course: '',
    examType: 'IAT-1',
    unit: 'Unit 1',
    part: 'Part A (2 Marks)',
    marks: 2,
    bloomLevel: 'K2',
    courseOutcome: 'CO1',
    questionText: '',
    isPublishedToStudents: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, cRes] = await Promise.all([
        portalService.getQuestions(),
        api.get('/courses').then((r) => r.data?.data || []).catch(() => []),
      ]);
      setQuestions(qRes?.data?.questions || []);
      const cList = Array.isArray(cRes) ? cRes : [];
      setCourses(cList);
      if (cList[0] && !form.course) {
        setForm((p) => ({ ...p, course: cList[0]._id }));
      }
    } catch (err) {
      setError(err?.message || 'Failed to load question bank');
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
    try {
      await portalService.createQuestion(form);
      setForm((p) => ({ ...p, questionText: '' }));
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Failed to add question');
    }
  };

  const handleDelete = async (id) => {
    await portalService.deleteQuestion(id);
    setQuestions((p) => p.filter((q) => q._id !== id));
  };

  const filtered = questions.filter((q) => {
    if (filterExam && q.examType !== filterExam) return false;
    if (filterCourse && q.course?._id !== filterCourse) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdQuiz className="text-[#168447]" />
            <span>Question Bank & Internal Paper Builder</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Faculty-authored questions for IAT-1, IAT-2, Model Exam, and ESE mapped to CO & Bloom&apos;s Level
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E2E8F0] hover:border-[#168447] text-[#243047] text-xs font-medium rounded-lg"
          >
            <MdPrint className="text-base" /> Print Paper
          </button>
          {isStaff && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#168447] hover:bg-[#116638] text-white text-xs font-medium rounded-lg"
            >
              <MdAdd className="text-base" />
              <span>{showForm ? 'Close' : 'Add Question'}</span>
            </button>
          )}
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">{error}</div>}

      {showForm && isStaff && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Course *</label>
              <select
                required
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Exam Type *</label>
              <select
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
              >
                {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">Part</label>
              <select
                value={form.part}
                onChange={(e) => {
                  const p = e.target.value;
                  const m = p.includes('13') ? 13 : p.includes('15') ? 15 : 2;
                  setForm({ ...form, part: p, marks: m });
                }}
                className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
              >
                {PARTS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">Unit</label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full px-2 py-2 text-xs border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">CO</label>
                <input
                  type="text"
                  value={form.courseOutcome}
                  onChange={(e) => setForm({ ...form, courseOutcome: e.target.value })}
                  className="w-full px-2 py-2 text-xs border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#243047] mb-1">Bloom</label>
                <select
                  value={form.bloomLevel}
                  onChange={(e) => setForm({ ...form, bloomLevel: e.target.value })}
                  className="w-full px-2 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
                >
                  {BLOOMS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#243047] mb-1">Question Text *</label>
            <textarea
              rows={3}
              required
              value={form.questionText}
              onChange={(e) => setForm({ ...form, questionText: e.target.value })}
              placeholder="Enter question..."
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs text-[#475569]">
              <input
                type="checkbox"
                checked={form.isPublishedToStudents}
                onChange={(e) => setForm({ ...form, isPublishedToStudents: e.target.checked })}
                className="accent-[#168447]"
              />
              Publish to Student Portal for exam preparation
            </label>
            <button type="submit" className="px-5 py-2 bg-[#168447] text-white text-xs font-medium rounded-lg">
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex flex-wrap gap-2 items-center">
        <button
          type="button"
          onClick={() => setFilterExam('')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filterExam === '' ? 'bg-[#168447] text-white' : 'bg-[#F8FAFC] text-[#475569]'}`}
        >
          All Exams
        </button>
        {EXAM_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterExam(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filterExam === t ? 'bg-[#168447] text-white' : 'bg-[#F8FAFC] text-[#475569]'}`}
          >
            {t}
          </button>
        ))}
        <select
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          className="ml-auto px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white"
        >
          <option value="">All Courses</option>
          {courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
        </select>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">Loading question bank...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#64748B]">
            No questions added yet.
          </div>
        ) : (
          filtered.map((q, idx) => (
            <div key={q._id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#168447] font-semibold">{q.examType}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">{q.part}</span>
                  <span className="text-[#64748B] font-medium">{q.course?.code} · {q.unit} · {q.courseOutcome} · {q.bloomLevel}</span>
                </div>
                <p className="text-sm text-[#1E293B] font-medium">
                  {idx + 1}. {q.questionText}
                </p>
              </div>
              {isStaff && (
                <button
                  type="button"
                  onClick={() => handleDelete(q._id)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg shrink-0"
                  title="Delete Question"
                >
                  <MdDelete className="text-base" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
