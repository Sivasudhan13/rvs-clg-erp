import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MdAssignment,
  MdConfirmationNumber,
  MdFactCheck,
  MdHistory,
  MdLeaderboard,
  MdOndemandVideo,
  MdTableChart,
  MdMenuBook,
  MdArrowForward,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import * as portalService from '../../services/portalService.js';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    notesCount: 0,
    videosCount: 0,
    assignmentsCount: 0,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      portalService.getStudyMaterials().catch(() => ({ data: { materials: [] } })),
      portalService.getAssignments().catch(() => ({ data: { assignments: [] } })),
    ]).then(([matRes, assignRes]) => {
      if (!active) return;
      const materials = matRes?.data?.materials || [];
      const assignments = assignRes?.data?.assignments || [];
      setStats({
        notesCount: materials.filter((m) => m.type !== 'video').length,
        videosCount: materials.filter((m) => m.type === 'video').length,
        assignmentsCount: assignments.length,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      title: 'Notes & Study Materials',
      value: stats.notesCount,
      subtitle: 'Unit-wise lecture notes & PDFs',
      icon: MdMenuBook,
      to: '/academics/study-materials',
      color: 'bg-emerald-50 text-[#168447]',
    },
    {
      title: 'Faculty Video Lectures',
      value: stats.videosCount,
      subtitle: 'Recorded & reference video links',
      icon: MdOndemandVideo,
      to: '/academics/study-materials',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Assignments',
      value: stats.assignmentsCount,
      subtitle: 'View tasks, submit & check grades',
      icon: MdAssignment,
      to: '/academics/assignments',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Results & Marks',
      value: 'View',
      subtitle: 'Internal marks & semester results',
      icon: MdLeaderboard,
      to: '/academics/results',
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  const quickActions = [
    { label: 'Class Timetable', to: '/academics/timetable', icon: MdTableChart },
    { label: 'Hall Ticket', to: '/academics/hall-tickets', icon: MdConfirmationNumber },
    { label: 'Result Check', to: '/academics/result-check', icon: MdFactCheck },
    { label: 'My Activity Log', to: '/student-logs', icon: MdHistory },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-[#168447] to-[#116638] rounded-2xl p-6 text-white shadow-sm">
        <div className="text-xs uppercase tracking-wider text-emerald-100 font-medium">
          RVS Student Portal
        </div>
        <h1 className="text-2xl font-bold mt-1">
          Welcome back, {user?.firstName} {user?.lastName}
        </h1>
        <p className="text-sm text-emerald-50/90 mt-1">
          Access your notes, faculty video lectures, assignments, timetable, and exam results in one place.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.to}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 hover:border-[#168447]/60 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="text-xl" />
                </div>
                <MdArrowForward className="text-[#94A3B8] group-hover:text-[#168447] transition-colors" />
              </div>
              <div className="mt-4 text-2xl font-bold text-[#1E293B]">{card.value}</div>
              <div className="text-sm font-semibold text-[#243047] mt-0.5">{card.title}</div>
              <div className="text-xs text-[#64748B] mt-1">{card.subtitle}</div>
            </Link>
          );
        })}
      </div>

      {/* Quick Navigation */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#243047] mb-3">Quick Academic Links</h2>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.label}
                to={act.to}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#168447] hover:text-[#168447] text-sm font-medium text-[#334155] transition-colors"
              >
                <Icon className="text-lg" />
                <span>{act.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
