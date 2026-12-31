import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { MdBook, MdLeaderboard, MdAssignment, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import FacultyProfile from '../../components/dashboard/FacultyProfile.jsx';
import TimetableGrid from '../../components/dashboard/TimetableGrid.jsx';
import MissingAttendanceChart from '../../components/dashboard/MissingAttendanceChart.jsx';
import LessonPlanChart from '../../components/dashboard/LessonPlanChart.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';
import * as portalService from '../../services/portalService.js';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [facultyDoc, setFacultyDoc] = useState(null);
  const [timetableSlots, setTimetableSlots] = useState([]);
  const [lessonPlans, setLessonPlans] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [assignmentsCount, setAssignmentsCount] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/academics/faculty?limit=50').then((r) => r.data?.data || []).catch(() => []),
      api.get('/academics/timetable').then((r) => r.data?.data || []).catch(() => []),
      api.get('/academics/lesson-plans?limit=100').then((r) => r.data?.data || []).catch(() => []),
      api.get('/academics/attendance?limit=100').then((r) => r.data?.data || []).catch(() => []),
      portalService.getStudyMaterials().then((r) => r.data?.materials || []).catch(() => []),
      portalService.getAssignments().then((r) => r.data?.assignments || []).catch(() => []),
    ]).then(([facs, tt, lps, atts, mats, assigns]) => {
      if (!active) return;
      const myFac = Array.isArray(facs)
        ? facs.find((f) => f.user?._id === user?._id || f.user?.email === user?.email)
        : null;
      setFacultyDoc(myFac || null);
      setTimetableSlots(Array.isArray(tt) ? tt : []);
      setLessonPlans(Array.isArray(lps) ? lps : []);
      setAttendanceList(Array.isArray(atts) ? atts : []);
      setMaterialsCount(Array.isArray(mats) ? mats.length : 0);
      setAssignmentsCount(Array.isArray(assigns) ? assigns.length : 0);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const prevDay = () => setSelectedDate((d) => d.subtract(1, 'day'));
  const nextDay = () => setSelectedDate((d) => d.add(1, 'day'));
  const goToday = () => setSelectedDate(dayjs());

  const profileData = {
    name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Faculty Member',
    designation: user?.designation || (user?.role === 'hod' ? 'Head of Department' : 'Faculty'),
    department:
      facultyDoc?.department?.name ||
      user?.department?.name ||
      'Computer Science and Engineering',
    employeeId: user?.employeeId || facultyDoc?.facultyId || '—',
    email: user?.email || '—',
    phone: user?.altMobile || '—',
    joiningDate: user?.joiningDate ? dayjs(user.joiningDate).format('YYYY-MM-DD') : '—',
    experience: facultyDoc?.experience ? `${facultyDoc.experience} years` : '—',
  };

  const dayName = selectedDate.format('dddd');
  const dayTimetable = timetableSlots
    .filter((s) => s.day === dayName)
    .map((s) => ({
      hour: s.period,
      startTime: s.startTime,
      endTime: s.endTime,
      course: s.course?.name || 'Course',
      courseCode: s.course?.code || 'SUB',
      batch: s.batch?.name || 'Batch',
      department: facultyDoc?.department?.code || 'DEPT',
      classroom: s.classroom || 'LH-101',
    }));

  // Group attendance by course for chart
  const attByCourse = {};
  attendanceList.forEach((a) => {
    const code = a.course?.code || 'Course';
    if (!attByCourse[code]) attByCourse[code] = { course: code, scheduled: 0, missing: 0 };
    attByCourse[code].scheduled += 1;
    if (!a.isFinalized) attByCourse[code].missing += 0;
  });
  const attendanceChartData = Object.values(attByCourse).slice(0, 6);

  // Group lesson plans by batch for chart
  const lpByBatch = {};
  lessonPlans.forEach((lp) => {
    const bName = lp.batch?.name || 'Batch';
    if (!lpByBatch[bName]) lpByBatch[bName] = { batch: bName, completed: 0, pending: 0 };
    const comp = Number(lp.completedHours || 0);
    const tot = Number(lp.totalHours || 0);
    lpByBatch[bName].completed += comp;
    lpByBatch[bName].pending += Math.max(0, tot - comp);
  });
  const lessonPlanChartData = Object.values(lpByBatch).slice(0, 6);

  return (
    <div>
      <PageHeader title="Faculty Dashboard" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-1">
          <FacultyProfile faculty={profileData} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <StatCard
              icon={<MdBook className="text-[#168447] text-xl" />}
              title="Notes & Videos"
              value={String(materialsCount)}
            />
            <StatCard
              icon={<MdAssignment className="text-[#168447] text-xl" />}
              title="Assignments"
              value={String(assignmentsCount)}
            />
            <StatCard
              icon={<MdLeaderboard className="text-[#168447] text-xl" />}
              title="Publications"
              value={String(facultyDoc?.publications ?? 0)}
            />
          </div>

          <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm px-4 py-3 flex items-center gap-3">
            <button
              onClick={prevDay}
              className="p-1 rounded hover:bg-[#F5F7F8] text-[#64748B] hover:text-[#243047] transition-colors"
              aria-label="Previous day"
            >
              <MdChevronLeft className="text-xl" />
            </button>
            <div className="flex-1 text-center">
              <span className="text-sm font-medium text-[#243047]">
                {selectedDate.format('dddd, DD MMMM YYYY')}
              </span>
            </div>
            <button
              onClick={nextDay}
              className="p-1 rounded hover:bg-[#F5F7F8] text-[#64748B] hover:text-[#243047] transition-colors"
              aria-label="Next day"
            >
              <MdChevronRight className="text-xl" />
            </button>
            <button
              onClick={goToday}
              className="px-3 py-1 text-xs font-medium border border-[#168447] text-[#168447] rounded hover:bg-[#168447]/5 transition-colors"
            >
              Today
            </button>
          </div>

          <TimetableGrid timetable={dayTimetable} date={selectedDate.toDate()} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MissingAttendanceChart data={attendanceChartData} />
        <LessonPlanChart data={lessonPlanChartData} />
      </div>
    </div>
  );
}
