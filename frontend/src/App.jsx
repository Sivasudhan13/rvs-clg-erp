import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

// Auth
import Login from './pages/auth/Login.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';

// Dashboard
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';
import FacultyDashboard from './pages/dashboard/FacultyDashboard.jsx';

// Master Settings
import ManagementDashboard from './pages/master-settings/ManagementDashboard.jsx';
import UserList from './pages/master-settings/UserList.jsx';
import EditUser from './pages/master-settings/EditUser.jsx';
import CreateStaff from './pages/master-settings/CreateStaff.jsx';
import UserRoles from './pages/master-settings/UserRoles.jsx';
import LoginCredentials from './pages/master-settings/LoginCredentials.jsx';
import UserAudits from './pages/master-settings/UserAudits.jsx';
import InstitutionDetails from './pages/master-settings/InstitutionDetails.jsx';
import ERPSettings from './pages/master-settings/ERPSettings.jsx';
import SectionManagement from './pages/master-settings/SectionManagement.jsx';

// Academics
import StudentList from './pages/academics/StudentList.jsx';
import StudentProfile from './pages/academics/StudentProfile.jsx';
import StudentPromotion from './pages/academics/StudentPromotion.jsx';
import Departments from './pages/academics/Departments.jsx';
import Programs from './pages/academics/Programs.jsx';
import Regulations from './pages/academics/Regulations.jsx';
import Batches from './pages/academics/Batches.jsx';
import Courses from './pages/academics/Courses.jsx';
import ProgramCourses from './pages/academics/ProgramCourses.jsx';
import FacultyDirectory from './pages/academics/FacultyDirectory.jsx';
import FacultySwap from './pages/academics/FacultySwap.jsx';
import LessonPlans from './pages/academics/LessonPlans.jsx';
import Attendance from './pages/academics/Attendance.jsx';
import UnlockAttendance from './pages/academics/UnlockAttendance.jsx';
import InternalMarks from './pages/academics/InternalMarks.jsx';
import Timetable from './pages/academics/Timetable.jsx';
import AcademicCalendar from './pages/academics/AcademicCalendar.jsx';
import AssessmentSchedule from './pages/academics/AssessmentSchedule.jsx';
import AssessmentComponents from './pages/academics/AssessmentComponents.jsx';
import HallManagement from './pages/academics/HallManagement.jsx';
import HallTickets from './pages/academics/HallTickets.jsx';
import TheoryMarks from './pages/academics/TheoryMarks.jsx';
import PracticalMarks from './pages/academics/PracticalMarks.jsx';
import Results from './pages/academics/Results.jsx';
import ResultCheck from './pages/academics/ResultCheck.jsx';
import ESEValuation from './pages/academics/ESEValuation.jsx';
import InternalExamAttendance from './pages/academics/InternalExamAttendance.jsx';

// Reports
import ReportsDashboard from './pages/reports/ReportsDashboard.jsx';
import StudentReport from './pages/reports/StudentReport.jsx';
import FacultyReport from './pages/reports/FacultyReport.jsx';
import AttendanceReport from './pages/reports/AttendanceReport.jsx';
import CourseReport from './pages/reports/CourseReport.jsx';
import BatchReport from './pages/reports/BatchReport.jsx';
import ResultReport from './pages/reports/ResultReport.jsx';
import LessonPlanReport from './pages/reports/LessonPlanReport.jsx';

// Errors
import NotFound from './pages/errors/NotFound.jsx';
import Unauthorized from './pages/errors/Unauthorized.jsx';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Error pages (accessible without auth) */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected dashboard routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Dashboard */}
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/faculty-dashboard" element={<FacultyDashboard />} />

            {/* Master Settings */}
            <Route path="/master-settings/management" element={<ManagementDashboard />} />
            <Route path="/master-settings/admin" element={<ManagementDashboard />} />
            <Route path="/master-settings/login-credentials" element={<LoginCredentials />} />
            <Route path="/master-settings/upload-profile" element={<CreateStaff />} />
            <Route path="/master-settings/users-profile" element={<UserList />} />
            <Route path="/master-settings/users-role" element={<UserRoles />} />
            <Route path="/master-settings/create-staff" element={<CreateStaff />} />
            <Route path="/master-settings/users/:id/edit" element={<EditUser />} />
            <Route path="/master-settings/audits" element={<UserAudits />} />
            <Route path="/master-settings/sections" element={<SectionManagement />} />
            <Route path="/master-settings/erp-settings" element={<ERPSettings />} />
            <Route path="/master-settings/institution" element={<InstitutionDetails />} />
            <Route path="/master-settings/workflow" element={<ManagementDashboard />} />
            <Route path="/master-settings/report-footer" element={<ManagementDashboard />} />
            <Route path="/master-settings/batch-reports" element={<BatchReport />} />

            {/* Academics */}
            <Route path="/academics/hall-ticket" element={<HallTickets />} />
            <Route path="/academics/students" element={<StudentList />} />
            <Route path="/academics/students/:id" element={<StudentProfile />} />
            <Route path="/academics/student-promote" element={<StudentPromotion />} />
            <Route path="/academics/regulations" element={<Regulations />} />
            <Route path="/academics/batches" element={<Batches />} />
            <Route path="/academics/departments" element={<Departments />} />
            <Route path="/academics/branches" element={<Departments />} />
            <Route path="/academics/degrees" element={<Programs />} />
            <Route path="/academics/programs" element={<Programs />} />
            <Route path="/academics/academic-term" element={<AcademicCalendar />} />
            <Route path="/academics/courses" element={<Courses />} />
            <Route path="/academics/program-courses" element={<ProgramCourses />} />
            <Route path="/academics/faculty-dashboard" element={<FacultyDashboard />} />
            <Route path="/academics/faculty-directory" element={<FacultyDirectory />} />
            <Route path="/academics/faculty-swap" element={<FacultySwap />} />
            <Route path="/academics/academics" element={<AdminDashboard />} />
            <Route path="/academics/lesson-plan" element={<LessonPlans />} />
            <Route path="/academics/upload-internal" element={<InternalMarks />} />
            <Route path="/academics/internal-details" element={<InternalMarks />} />
            <Route path="/academics/timetable" element={<Timetable />} />
            <Route path="/academics/attendance" element={<Attendance />} />
            <Route path="/academics/revise-attendance" element={<UnlockAttendance />} />
            <Route path="/academics/student-attendance" element={<Attendance />} />
            <Route path="/academics/assessment-schedule" element={<AssessmentSchedule />} />
            <Route path="/academics/assessment-components" element={<AssessmentComponents />} />
            <Route path="/academics/hall-management" element={<HallManagement />} />
            <Route path="/academics/theory-marks" element={<TheoryMarks />} />
            <Route path="/academics/practical-marks" element={<PracticalMarks />} />
            <Route path="/academics/results" element={<Results />} />
            <Route path="/academics/result-check" element={<ResultCheck />} />
            <Route path="/academics/ese-valuation" element={<ESEValuation />} />
            <Route path="/academics/internal-exam-attendance" element={<InternalExamAttendance />} />
            <Route path="/academics/calendar" element={<AcademicCalendar />} />

            {/* Reports */}
            <Route path="/reports" element={<ReportsDashboard />} />
            <Route path="/reports/students" element={<StudentReport />} />
            <Route path="/reports/faculty" element={<FacultyReport />} />
            <Route path="/reports/attendance" element={<AttendanceReport />} />
            <Route path="/reports/courses" element={<CourseReport />} />
            <Route path="/reports/batch" element={<BatchReport />} />
            <Route path="/reports/results" element={<ResultReport />} />
            <Route path="/reports/lesson-plan" element={<LessonPlanReport />} />
            <Route path="/reports/marks" element={<ResultReport />} />

            {/* Profile */}
            <Route path="/profile" element={<AdminDashboard />} />
            <Route path="/change-password" element={<AdminDashboard />} />
          </Route>
        </Route>

        {/* 404 catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
