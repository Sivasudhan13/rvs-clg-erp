import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';

// Auth pages
const Login = lazy(() => import('../pages/auth/Login.jsx'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword.jsx'));

// Dashboard pages
const AdminDashboard = lazy(() => import('../pages/dashboard/AdminDashboard.jsx'));
const FacultyDashboard = lazy(() => import('../pages/dashboard/FacultyDashboard.jsx'));

// Master Settings pages
const ManagementDashboard = lazy(() => import('../pages/master-settings/ManagementDashboard.jsx'));
const UserList = lazy(() => import('../pages/master-settings/UserList.jsx'));
const EditUser = lazy(() => import('../pages/master-settings/EditUser.jsx'));
const CreateStaff = lazy(() => import('../pages/master-settings/CreateStaff.jsx'));
const UserRoles = lazy(() => import('../pages/master-settings/UserRoles.jsx'));
const LoginCredentials = lazy(() => import('../pages/master-settings/LoginCredentials.jsx'));
const UserAudits = lazy(() => import('../pages/master-settings/UserAudits.jsx'));
const InstitutionDetails = lazy(() => import('../pages/master-settings/InstitutionDetails.jsx'));
const ERPSettings = lazy(() => import('../pages/master-settings/ERPSettings.jsx'));
const SectionManagement = lazy(() => import('../pages/master-settings/SectionManagement.jsx'));

// Academics pages
const StudentList = lazy(() => import('../pages/academics/StudentList.jsx'));
const StudentProfile = lazy(() => import('../pages/academics/StudentProfile.jsx'));
const StudentPromotion = lazy(() => import('../pages/academics/StudentPromotion.jsx'));
const Departments = lazy(() => import('../pages/academics/Departments.jsx'));
const Programs = lazy(() => import('../pages/academics/Programs.jsx'));
const Regulations = lazy(() => import('../pages/academics/Regulations.jsx'));
const Batches = lazy(() => import('../pages/academics/Batches.jsx'));
const Courses = lazy(() => import('../pages/academics/Courses.jsx'));
const ProgramCourses = lazy(() => import('../pages/academics/ProgramCourses.jsx'));
const FacultyDirectory = lazy(() => import('../pages/academics/FacultyDirectory.jsx'));
const FacultySwap = lazy(() => import('../pages/academics/FacultySwap.jsx'));
const LessonPlans = lazy(() => import('../pages/academics/LessonPlans.jsx'));
const Attendance = lazy(() => import('../pages/academics/Attendance.jsx'));
const UnlockAttendance = lazy(() => import('../pages/academics/UnlockAttendance.jsx'));
const InternalMarks = lazy(() => import('../pages/academics/InternalMarks.jsx'));
const Timetable = lazy(() => import('../pages/academics/Timetable.jsx'));
const AcademicCalendar = lazy(() => import('../pages/academics/AcademicCalendar.jsx'));
const AssessmentSchedule = lazy(() => import('../pages/academics/AssessmentSchedule.jsx'));
const AssessmentComponents = lazy(() => import('../pages/academics/AssessmentComponents.jsx'));
const HallManagement = lazy(() => import('../pages/academics/HallManagement.jsx'));
const HallTickets = lazy(() => import('../pages/academics/HallTickets.jsx'));
const TheoryMarks = lazy(() => import('../pages/academics/TheoryMarks.jsx'));
const PracticalMarks = lazy(() => import('../pages/academics/PracticalMarks.jsx'));
const Results = lazy(() => import('../pages/academics/Results.jsx'));
const ResultCheck = lazy(() => import('../pages/academics/ResultCheck.jsx'));
const ESEValuation = lazy(() => import('../pages/academics/ESEValuation.jsx'));
const InternalExamAttendance = lazy(() => import('../pages/academics/InternalExamAttendance.jsx'));

// Reports pages
const ReportsDashboard = lazy(() => import('../pages/reports/ReportsDashboard.jsx'));

// Profile pages
const MyProfile = lazy(() => import('../pages/profile/MyProfile.jsx'));
const ChangePassword = lazy(() => import('../pages/profile/ChangePassword.jsx'));
const StudentReport = lazy(() => import('../pages/reports/StudentReport.jsx'));
const FacultyReport = lazy(() => import('../pages/reports/FacultyReport.jsx'));
const AttendanceReport = lazy(() => import('../pages/reports/AttendanceReport.jsx'));
const CourseReport = lazy(() => import('../pages/reports/CourseReport.jsx'));
const BatchReport = lazy(() => import('../pages/reports/BatchReport.jsx'));
const ResultReport = lazy(() => import('../pages/reports/ResultReport.jsx'));
const LessonPlanReport = lazy(() => import('../pages/reports/LessonPlanReport.jsx'));

// Error pages
const NotFound = lazy(() => import('../pages/errors/NotFound.jsx'));
const Unauthorized = lazy(() => import('../pages/errors/Unauthorized.jsx'));

function SuspenseWrapper({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

// Role-based dashboard: faculty/hod see FacultyDashboard, everyone else sees AdminDashboard
function RoleDashboard() {
  const { user } = useAuth();
  if (user?.role === 'faculty' || user?.role === 'hod') return <FacultyDashboard />;
  return <AdminDashboard />;
}

export default function AppRoutes() {
  return (
    <SuspenseWrapper>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<RoleDashboard />} />
            <Route path="/academics/faculty-dashboard" element={<FacultyDashboard />} />

            {/* Master Settings — admin/super_admin only */}
            <Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin']} />}>
              <Route path="/master-settings/management-dashboard" element={<ManagementDashboard />} />
              <Route path="/master-settings/admin-dashboard" element={<ManagementDashboard />} />
              <Route path="/master-settings/users" element={<UserList />} />
              <Route path="/master-settings/users/:id/edit" element={<EditUser />} />
              <Route path="/master-settings/create-staff" element={<CreateStaff />} />
              <Route path="/master-settings/user-roles" element={<UserRoles />} />
              <Route path="/master-settings/login-credentials" element={<LoginCredentials />} />
              <Route path="/master-settings/user-audits" element={<UserAudits />} />
              <Route path="/master-settings/institution" element={<InstitutionDetails />} />
              <Route path="/master-settings/erp-settings" element={<ERPSettings />} />
              <Route path="/master-settings/sections" element={<SectionManagement />} />
              <Route path="/master-settings/upload-profile" element={<UserList />} />
              <Route path="/master-settings/workflow" element={<ManagementDashboard />} />
              <Route path="/master-settings/report-footer" element={<ERPSettings />} />
              <Route path="/master-settings/batch-reports" element={<ManagementDashboard />} />
            </Route>

            {/* Academics — super_admin, admin, hod, faculty */}
            <Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin', 'hod', 'faculty']} />}>
              <Route path="/academics/students" element={<StudentList />} />
              <Route path="/academics/students/:id" element={<StudentProfile />} />
              <Route path="/academics/student-promote" element={<StudentPromotion />} />
              <Route path="/academics/departments" element={<Departments />} />
              <Route path="/academics/programs" element={<Programs />} />
              <Route path="/academics/regulations" element={<Regulations />} />
              <Route path="/academics/batches" element={<Batches />} />
              <Route path="/academics/courses" element={<Courses />} />
              <Route path="/academics/program-courses" element={<ProgramCourses />} />
              <Route path="/academics/faculty-directory" element={<FacultyDirectory />} />
              <Route path="/academics/faculty-swap" element={<FacultySwap />} />
              <Route path="/academics/lesson-plans" element={<LessonPlans />} />
              <Route path="/academics/attendance" element={<Attendance />} />
              <Route path="/academics/unlock-attendance" element={<UnlockAttendance />} />
              <Route path="/academics/internal-marks" element={<InternalMarks />} />
              <Route path="/academics/timetable" element={<Timetable />} />
              <Route path="/academics/academic-calendar" element={<AcademicCalendar />} />
              <Route path="/academics/assessment-schedule" element={<AssessmentSchedule />} />
              <Route path="/academics/assessment-components" element={<AssessmentComponents />} />
              <Route path="/academics/halls" element={<HallManagement />} />
              <Route path="/academics/hall-tickets" element={<HallTickets />} />
              <Route path="/academics/theory-marks" element={<TheoryMarks />} />
              <Route path="/academics/practical-marks" element={<PracticalMarks />} />
              <Route path="/academics/results" element={<Results />} />
              <Route path="/academics/result-check" element={<ResultCheck />} />
              <Route path="/academics/ese-valuation" element={<ESEValuation />} />
              <Route path="/academics/internal-exam-attendance" element={<InternalExamAttendance />} />
              <Route path="/academics/hour-settings" element={<Timetable />} />
              <Route path="/academics/dept-calendar" element={<AcademicCalendar />} />
              <Route path="/academics/groups" element={<Departments />} />
              <Route path="/academics/professor-allocation" element={<FacultyDirectory />} />
              <Route path="/academics/prev-course-schedule" element={<Courses />} />
              <Route path="/academics/elective-count" element={<Courses />} />
              <Route path="/academics/cia-hall-allocation" element={<HallManagement />} />
              <Route path="/academics/student-upload-course" element={<StudentList />} />
              <Route path="/academics/staff-lesson-plans" element={<LessonPlans />} />
              <Route path="/academics/branches" element={<Departments />} />
              <Route path="/academics/degrees" element={<Programs />} />
              <Route path="/academics/academic-terms" element={<Batches />} />
            </Route>

            {/* Profile — all authenticated users */}
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* Reports — super_admin, admin, hod, faculty */}
            <Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin', 'hod', 'faculty']} />}>
              <Route path="/reports" element={<ReportsDashboard />} />
              <Route path="/reports/students" element={<StudentReport />} />
              <Route path="/reports/faculty" element={<FacultyReport />} />
              <Route path="/reports/attendance" element={<AttendanceReport />} />
              <Route path="/reports/courses" element={<CourseReport />} />
              <Route path="/reports/batches" element={<BatchReport />} />
              <Route path="/reports/results" element={<ResultReport />} />
              <Route path="/reports/lesson-plans" element={<LessonPlanReport />} />
              <Route path="/reports/examinations" element={<ReportsDashboard />} />
              <Route path="/reports/missing-attendance" element={<AttendanceReport />} />
              <Route path="/reports/user-audits" element={<ReportsDashboard />} />
              <Route path="/reports/promotions" element={<ReportsDashboard />} />
            </Route>
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </SuspenseWrapper>
  );
}
