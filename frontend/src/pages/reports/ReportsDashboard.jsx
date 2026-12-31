import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MdBarChart, MdArrowForward } from 'react-icons/md';
import api from '../../services/api.js';

export default function ReportsDashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api
      .get('/reports/summary')
      .then((res) => setSummary(res?.data?.data || null))
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Student Report', count: summary?.students ?? '—', to: '/reports/students' },
    { label: 'Faculty Report', count: summary?.faculty ?? '—', to: '/reports/faculty' },
    { label: 'Attendance Report', count: summary?.attendanceSessions ?? '—', to: '/reports/attendance' },
    { label: 'Course Report', count: summary?.courses ?? '—', to: '/reports/courses' },
    { label: 'Batch Report', count: summary?.batches ?? '—', to: '/reports/batches' },
    { label: 'Results Report', count: summary?.markEntries ?? '—', to: '/reports/results' },
    { label: 'Lesson Plan Report', count: summary?.lessonPlans ?? '—', to: '/reports/lesson-plans' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
          <MdBarChart className="text-[#168447]" />
          <span>Reports & Analytics Dashboard</span>
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Live institutional metrics with CSV/Excel export and print support
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:border-[#168447] hover:shadow-sm transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">{c.label}</span>
              <MdArrowForward className="text-[#94A3B8] group-hover:text-[#168447]" />
            </div>
            <div className="text-2xl font-bold text-[#1E293B] mt-3">{c.count}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
