import React, { useState } from 'react';
import dayjs from 'dayjs';
import { MdBook, MdLeaderboard, MdAssignment, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import FacultyProfile from '../../components/dashboard/FacultyProfile.jsx';
import TimetableGrid from '../../components/dashboard/TimetableGrid.jsx';
import MissingAttendanceChart from '../../components/dashboard/MissingAttendanceChart.jsx';
import LessonPlanChart from '../../components/dashboard/LessonPlanChart.jsx';

const sampleFaculty = {
  name: 'Dr. Ramesh Kumar',
  designation: 'Associate Professor',
  department: 'Computer Science and Engineering',
  employeeId: 'EMP001',
  email: 'ramesh.kumar@rvscem.edu.in',
  phone: '+91 98765 43210',
  joiningDate: '2018-07-01',
  experience: '6 years',
};

const sampleTimetable = [
  { hour: 1, startTime: '09:00', endTime: '09:50', course: 'Data Structures', courseCode: 'CS301', batch: '2022-CSE-A', department: 'CSE', classroom: 'LH-101' },
  { hour: 2, startTime: '10:00', endTime: '10:50', course: 'Database Management', courseCode: 'CS302', batch: '2021-CSE-B', department: 'CSE', classroom: 'LH-102' },
  { hour: 4, startTime: '12:00', endTime: '12:50', course: 'Operating Systems', courseCode: 'CS401', batch: '2022-CSE-A', department: 'CSE', classroom: 'LH-103' },
];

const sampleAttendanceData = [
  { course: 'CS301', scheduled: 45, missing: 3 },
  { course: 'CS302', scheduled: 42, missing: 0 },
  { course: 'CS401', scheduled: 38, missing: 5 },
];

const sampleLessonPlanData = [
  { batch: '2022-CSE-A', completed: 32, pending: 8 },
  { batch: '2021-CSE-B', completed: 28, pending: 12 },
  { batch: '2022-CSE-B', completed: 35, pending: 5 },
];

export default function FacultyDashboard() {
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const prevDay = () => setSelectedDate((d) => d.subtract(1, 'day'));
  const nextDay = () => setSelectedDate((d) => d.add(1, 'day'));
  const goToday = () => setSelectedDate(dayjs());

  return (
    <div>
      <PageHeader title="Faculty Dashboard" />

      {/* Main two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Left: Faculty Profile */}
        <div className="lg:col-span-1">
          <FacultyProfile faculty={sampleFaculty} />
        </div>

        {/* Right: Stats + Timetable */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard
              icon={<MdBook className="text-[#168447] text-xl" />}
              title="Current Courses"
              value="3"
            />
            <StatCard
              icon={<MdLeaderboard className="text-[#168447] text-xl" />}
              title="Avg Result %"
              value="78%"
            />
            <StatCard
              icon={<MdAssignment className="text-[#168447] text-xl" />}
              title="Publications"
              value="8"
            />
          </div>

          {/* Date navigation bar */}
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
              className="px-3 py-1 text-xs font-medium border border-[#168447] text-[#168447] rounded
                hover:bg-[#168447]/5 transition-colors"
            >
              Today
            </button>
          </div>

          {/* Timetable */}
          <TimetableGrid timetable={sampleTimetable} date={selectedDate.toDate()} />
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MissingAttendanceChart data={sampleAttendanceData} />
        <LessonPlanChart data={sampleLessonPlanData} />
      </div>
    </div>
  );
}
