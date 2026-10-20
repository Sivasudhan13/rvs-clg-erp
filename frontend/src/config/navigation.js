export const navConfig = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'MdDashboard',
    path: '/dashboard',
    permission: ['super_admin', 'admin', 'hod', 'faculty', 'student'],
  },
  {
    id: 'master-settings',
    label: 'Master Settings',
    icon: 'MdSettings',
    path: '/master-settings',
    permission: ['super_admin', 'admin'],
    megaMenu: [
      {
        category: 'User Settings',
        items: [
          { label: 'Management Dashboard', path: '/master-settings/management-dashboard', icon: 'MdDashboard' },
          { label: 'Admin Dashboard', path: '/master-settings/admin-dashboard', icon: 'MdAdminPanelSettings' },
          { label: 'Login Credential Dashboard', path: '/master-settings/login-credentials', icon: 'MdKey' },
          { label: 'Upload Profile', path: '/master-settings/upload-profile', icon: 'MdUpload' },
          { label: 'Users Profile Information', path: '/master-settings/users', icon: 'MdPeople' },
          { label: 'Users Role Information', path: '/master-settings/user-roles', icon: 'MdManageAccounts' },
          { label: 'Create Staff Profile', path: '/master-settings/create-staff', icon: 'MdPersonAdd' },
        ]
      },
      {
        category: 'User Audits',
        items: [
          { label: 'User Audits Dashboard', path: '/master-settings/user-audits', icon: 'MdHistory' },
        ]
      },
      {
        category: 'ERP Settings',
        items: [
          { label: 'Create Section', path: '/master-settings/sections', icon: 'MdSegment' },
          { label: 'ERP Base Settings', path: '/master-settings/erp-settings', icon: 'MdTune' },
          { label: 'Institution Details', path: '/master-settings/institution', icon: 'MdSchool' },
          { label: 'Workflow Dashboard', path: '/master-settings/workflow', icon: 'MdAccountTree' },
          { label: 'Report Footer Responsibility', path: '/master-settings/report-footer', icon: 'MdAssignment' },
        ]
      },
      {
        category: 'Batch Reports',
        items: [
          { label: 'Batch Report Dashboard', path: '/master-settings/batch-reports', icon: 'MdBarChart' },
        ]
      }
    ]
  },
  {
    id: 'academics',
    label: 'Academics',
    icon: 'MdMenuBook',
    path: '/academics',
    permission: ['super_admin', 'admin', 'hod', 'faculty'],
    megaMenu: [
      {
        category: 'Student Profile',
        items: [
          { label: 'Hall Ticket', path: '/academics/hall-tickets', icon: 'MdConfirmationNumber' },
        ]
      },
      {
        category: 'Students',
        items: [
          { label: 'Student List', path: '/academics/students', icon: 'MdPeopleAlt' },
          { label: 'Student Promote', path: '/academics/student-promote', icon: 'MdArrowUpward' },
        ]
      },
      {
        category: 'Annual Settings',
        items: [
          { label: 'Regulations', path: '/academics/regulations', icon: 'MdGavel' },
          { label: 'Batches', path: '/academics/batches', icon: 'MdGroups' },
          { label: 'Departments', path: '/academics/departments', icon: 'MdCorporateFare' },
          { label: 'Branches', path: '/academics/branches', icon: 'MdAccountTree' },
          { label: 'Degrees', path: '/academics/degrees', icon: 'MdSchool' },
          { label: 'Programs', path: '/academics/programs', icon: 'MdAutoStories' },
          { label: 'Academic Term', path: '/academics/academic-terms', icon: 'MdCalendarMonth' },
          { label: 'Courses', path: '/academics/courses', icon: 'MdBook' },
          { label: 'Program-Courses', path: '/academics/program-courses', icon: 'MdLibraryBooks' },
        ]
      },
      {
        category: 'During Term',
        items: [
          { label: 'Faculty Dashboard', path: '/academics/faculty-dashboard', icon: 'MdDashboard' },
          { label: 'Faculty Swap', path: '/academics/faculty-swap', icon: 'MdSwapHoriz' },
          { label: 'Academics', path: '/academics/academic-calendar', icon: 'MdCalendarToday' },
          { label: 'Lesson Plan', path: '/academics/lesson-plans', icon: 'MdPlaylistAddCheck' },
          { label: 'Upload Internal Marks', path: '/academics/internal-marks', icon: 'MdUploadFile' },
          { label: 'Staff Lesson Plan', path: '/academics/staff-lesson-plans', icon: 'MdAssignmentTurnedIn' },
          { label: 'All Day Attendance', path: '/academics/attendance', icon: 'MdFactCheck' },
          { label: 'Unlock Attendance', path: '/academics/unlock-attendance', icon: 'MdLockOpen' },
          { label: 'Previous Semester Course Schedule', path: '/academics/prev-course-schedule', icon: 'MdHistory' },
          { label: 'Internal Exam Attendance', path: '/academics/internal-exam-attendance', icon: 'MdHowToReg' },
          { label: 'Results', path: '/academics/results', icon: 'MdLeaderboard' },
          { label: 'Result Check', path: '/academics/result-check', icon: 'MdFactCheck' },
        ]
      },
      {
        category: 'Term Settings',
        items: [
          { label: 'Professor Allocation', path: '/academics/professor-allocation', icon: 'MdPersonPin' },
          { label: 'Academic Hour Setting', path: '/academics/hour-settings', icon: 'MdSchedule' },
          { label: 'Department Calendar', path: '/academics/dept-calendar', icon: 'MdEvent' },
          { label: 'Group Setting', path: '/academics/groups', icon: 'MdGroupWork' },
          { label: 'Time Table Master', path: '/academics/timetable', icon: 'MdTableChart' },
        ]
      },
      {
        category: 'Pre-Term',
        items: [
          { label: 'Hall', path: '/academics/halls', icon: 'MdMeetingRoom' },
          { label: 'CIA Hall Allocation', path: '/academics/cia-hall-allocation', icon: 'MdEventSeat' },
          { label: 'Student Upload Course', path: '/academics/student-upload-course', icon: 'MdUpload' },
        ]
      },
      {
        category: 'Internal Settings',
        items: [
          { label: 'Internal Assessment Schedule', path: '/academics/assessment-schedule', icon: 'MdEventNote' },
          { label: 'Internal Components Settings', path: '/academics/assessment-components', icon: 'MdTune' },
        ]
      },
      {
        category: 'Post-Term',
        items: [
          { label: 'Practical/Project ESE Mark Entry', path: '/academics/practical-marks', icon: 'MdScience' },
          { label: 'Theory Mark Entry', path: '/academics/theory-marks', icon: 'MdEdit' },
          { label: 'ESE Online Valuation', path: '/academics/ese-valuation', icon: 'MdGrade' },
        ]
      }
    ]
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'MdBarChart',
    path: '/reports',
    permission: ['super_admin', 'admin', 'hod', 'faculty'],
    megaMenu: [
      {
        category: 'Reports',
        items: [
          { label: 'Student Report', path: '/reports/students', icon: 'MdPeople' },
          { label: 'Faculty Report', path: '/reports/faculty', icon: 'MdPerson' },
          { label: 'Attendance Report', path: '/reports/attendance', icon: 'MdFactCheck' },
          { label: 'Course Report', path: '/reports/courses', icon: 'MdBook' },
          { label: 'Batch Report', path: '/reports/batches', icon: 'MdGroups' },
          { label: 'Examination Report', path: '/reports/examinations', icon: 'MdAssignment' },
          { label: 'Results Report', path: '/reports/results', icon: 'MdLeaderboard' },
          { label: 'Lesson Plan Report', path: '/reports/lesson-plans', icon: 'MdPlaylistAddCheck' },
          { label: 'Missing Attendance Report', path: '/reports/missing-attendance', icon: 'MdWarning' },
          { label: 'User Audit Report', path: '/reports/user-audits', icon: 'MdHistory' },
          { label: 'Student Promotion Report', path: '/reports/promotions', icon: 'MdArrowUpward' },
        ]
      }
    ]
  }
]
