# Implementation Plan — Phase 5 (Academic Configuration) & Phase 6 (Students & Faculty)

RVS College ERP. Phases 1-4 are complete. This plan builds the academic-configuration
backend/frontend (Phase 5) and the students & faculty backend/frontend (Phase 6).

The work decomposes into 4 separable, dependency-ordered features. Full per-feature
detail (steps, acceptance criteria, verification) lives in the FEAT artifacts:

- `.agents/tasks/phase56/features/FEAT-001.json` — Phase 5 Backend
- `.agents/tasks/phase56/features/FEAT-002.json` — Phase 6 Backend
- `.agents/tasks/phase56/features/FEAT-003.json` — Phase 5 Frontend
- `.agents/tasks/phase56/features/FEAT-004.json` — Phase 6 Frontend

Project context is captured in `.agents/tasks/phase56/context.json`.

## Key design decisions (grounded in the codebase)

- **New top-level routes, additive only.** Create dedicated `*.controller.js` +
  `*.routes.js` for AcademicYear, Regulation, Program, Batch, Course, ProgramCourse,
  Section, Student, Faculty, mounted at `/api/<entity>` and registered in `app.js`.
  The existing `academics.routes.js` (`/api/academics/*`) is left intact — it keeps the
  operational endpoints (timetable/lesson-plans/attendance/assessments/marks) and legacy
  config routes. Frontend services call the new top-level endpoints. Removing the old
  `/api/academics/*` config routes is out of scope (not required by the task, risk > reward).
- **AcademicYear needs `isActive`.** The model only has `isCurrent`. The spec needs both
  `toggleAcademicYearStatus` (isActive) and `setActiveAcademicYear`/`activate` (isCurrent =
  the single in-progress year). Add `isActive` to the model (defaults true; seed unaffected).
- **ProgramCourse needs `regulation`.** Spec filters/validates by regulationId; the model
  lacks it. Add `regulation` (ref Regulation) and extend the unique index to
  `{program, course, semester, regulation}`. `academicYearId` filter is accepted but not
  applied (the model has no academicYear on a curriculum mapping — documented decision).
- **Student needs `currentSemester` + `section`.** `promoteStudent` needs somewhere to write
  the promoted semester; the Student model has none. Add `currentSemester` (default 1) and
  `section` (ref Section). Backward compatible with seed data.
- **Faculty.facultyId = generated employeeId.** `idGenerators.js` defines
  `generateStudentId` (ST+2-digit year+4-digit seq) and `generateEmployeeId` (EMP+4-digit
  seq). For faculty, the generated employeeId is reused as `Faculty.facultyId` (spec only
  asks to auto-generate employeeId for faculty).
- **Faculty static routes before `/:id`.** `/dashboard`, `/timetable`,
  `/attendance-summary`, `/lesson-plan-summary` are declared before `/:id` in
  `faculty.routes.js` so they are not captured as an id param.
- **FacultyProfile timetable for an arbitrary id** uses the existing
  `/api/academics/timetable?faculty=<id>` endpoint (the dashboard `/faculty/timetable` is
  current-user only). FacultyDirectory "toggle status" toggles the linked User via
  `userService.toggleStatus` (the Faculty model has no isActive).
- **FacultyDashboard keeps its layout/sub-components** and only swaps mock data for real
  API calls, mapping the API responses to the existing `FacultyProfile`/`StatCard`/
  `TimetableGrid`/`MissingAttendanceChart`/`LessonPlanChart` prop shapes.
- **Commits are local only on `master`; never push.** Matches the prior phase34 workflow.

## Ordered implementation list

### FEAT-001 — Phase 5 Backend (foundation)

- [ ] 1. Create `backend/src/models/Section.js` (name, batchId, departmentId, capacity=60, isActive, timestamps). Style matches `Batch.js`.
      Files: backend/src/models/Section.js
      Verify: backend import check passes.
- [ ] 2. Add `isActive` to `AcademicYear.js`; add `regulation` ref + extend unique index on `ProgramCourse.js`.
      Files: backend/src/models/AcademicYear.js, backend/src/models/ProgramCourse.js
      Verify: backend import check passes.
- [ ] 3. Create `backend/src/validators/academic.validator.js` with Zod schemas for all 7 entities.
      Files: backend/src/validators/academic.validator.js
      Verify: backend import check passes.
- [ ] 4. Create the 7 academic controllers (academicYear, regulation, program, batch, course, programCourse, section) with full CRUD, validation, audit, toggle status, setActive (academic year), bulkCreate (programCourse). One item; many files following the `department.controller.js`/`user.controller.js` pattern.
      Files: backend/src/controllers/academicYear.controller.js, regulation.controller.js, program.controller.js, batch.controller.js, course.controller.js, programCourse.controller.js, section.controller.js
      Verify: backend import check passes.
- [ ] 5. Create the 7 route files (academicYear, regulation, program, batch, course, programCourse, section) with authenticate + authorize; static `/bulk` before `/:id` for programCourse.
      Files: backend/src/routes/academicYear.routes.js, regulation.routes.js, program.routes.js, batch.routes.js, course.routes.js, programCourse.routes.js, section.routes.js
      Verify: backend import check passes.
- [ ] 6. Register all 7 routes in `app.js` at `/api/<entity>`; keep existing routes.
      Files: backend/src/app.js
      Verify: `cd /e/invoices/draft/rvs-erp/backend && node -e "import('./src/app.js').then(()=>{console.log('imports ok');process.exit(0)}).catch(e=>{console.error(e);process.exit(1)})"` prints 'imports ok'.
- [ ] 7. Add Section seed data to `backend/scripts/seed.js` (after ProgramCourse block) + import Section model.
      Files: backend/scripts/seed.js
      Verify: `cd /e/invoices/draft/rvs-erp/backend && npm test` — 13 tests pass.

### FEAT-002 — Phase 6 Backend (depends on FEAT-001 for Section model)

- [ ] 8. Create `backend/src/utils/idGenerators.js` (generateStudentId, generateEmployeeId).
      Files: backend/src/utils/idGenerators.js
      Verify: backend import check passes.
- [ ] 9. Create `student.validator.js` and `faculty.validator.js`.
      Files: backend/src/validators/student.validator.js, backend/src/validators/faculty.validator.js
      Verify: backend import check passes.
- [ ] 10. Add `currentSemester` + `section` fields to `Student.js`.
      Files: backend/src/models/Student.js
      Verify: backend import check passes.
- [ ] 11. Create `student.controller.js` (getStudents, getStudentById, createStudent inline-user + auto-id + audit, updateStudent, promoteStudent, bulkPromoteStudents, toggleStudentStatus, getStudentAttendanceSummary, getStudentResults).
      Files: backend/src/controllers/student.controller.js
      Verify: backend import check passes.
- [ ] 12. Create `faculty.controller.js` (getFaculty, getFacultyById, createFaculty inline-user + auto-id + audit, updateFaculty, getFacultyDashboard, getFacultyTimetable, getFacultyAttendanceSummary, getFacultyLessonPlanSummary, publications CRUD).
      Files: backend/src/controllers/faculty.controller.js
      Verify: backend import check passes.
- [ ] 13. Create `student.routes.js` (bulk-promote before `/:id`) and `faculty.routes.js` (static dashboard/timetable/attendance-summary/lesson-plan-summary before `/:id`).
      Files: backend/src/routes/student.routes.js, backend/src/routes/faculty.routes.js
      Verify: backend import check passes.
- [ ] 14. Register `/api/students` and `/api/faculty` in `app.js`.
      Files: backend/src/app.js
      Verify: `cd /e/invoices/draft/rvs-erp/backend && node -e "import('./src/app.js').then(()=>{console.log('imports ok');process.exit(0)}).catch(e=>{console.error(e);process.exit(1)})"` prints 'imports ok'; `npm test` 13 pass.

### FEAT-003 — Phase 5 Frontend (depends on FEAT-001)

- [ ] 15. Create `academicService.js` (all /api/academic-years|regulations|programs|batches|courses|program-courses|sections calls).
      Files: frontend/src/services/academicService.js
      Verify: `cd /e/invoices/draft/rvs-erp/frontend && npm run build` — 0 errors.
- [ ] 16. Create reusable `CRUDTable.jsx` (wraps DataTable; Add button; edit/toggle actions; internal ConfirmDialog) and `FormModal.jsx` (Modal + form + Save/Cancel + loading).
      Files: frontend/src/components/common/CRUDTable.jsx, frontend/src/components/common/FormModal.jsx
      Verify: frontend build 0 errors.
- [ ] 17. Replace the 6 academic pages (Departments, Regulations, Batches, Programs, Courses, ProgramCourses) with real CRUD using CRUDTable + FormModal.
      Files: frontend/src/pages/academics/Departments.jsx, Regulations.jsx, Batches.jsx, Programs.jsx, Courses.jsx, ProgramCourses.jsx
      Verify: frontend build 0 errors; no mock data (grep).
- [ ] 18. Create `AcademicYears.jsx` (Set Active button) and replace `SectionManagement.jsx` with real /api/sections.
      Files: frontend/src/pages/academics/AcademicYears.jsx, frontend/src/pages/master-settings/SectionManagement.jsx
      Verify: frontend build 0 errors.
- [ ] 19. Add `/academics/academic-years` route in `AppRoutes.jsx`.
      Files: frontend/src/routes/AppRoutes.jsx
      Verify: `cd /e/invoices/draft/rvs-erp/frontend && npm run build` — 0 errors; `npm test` passes.

### FEAT-004 — Phase 6 Frontend (depends on FEAT-002 and FEAT-003)

- [ ] 20. Create `studentService.js` and `facultyService.js`.
      Files: frontend/src/services/studentService.js, frontend/src/services/facultyService.js
      Verify: frontend build 0 errors.
- [ ] 21. Replace StudentList (filters, table, actions, CSV export), StudentProfile (header + attendance + tabs), StudentPromotion (5-step wizard).
      Files: frontend/src/pages/academics/StudentList.jsx, StudentProfile.jsx, StudentPromotion.jsx
      Verify: frontend build 0 errors; no mock data.
- [ ] 22. Replace FacultyDirectory (filters, table, actions) and create FacultyProfile page (header, stats, tabs Profile/Publications/Timetable).
      Files: frontend/src/pages/academics/FacultyDirectory.jsx, frontend/src/pages/academics/FacultyProfile.jsx
      Verify: frontend build 0 errors; no mock data.
- [ ] 23. Update FacultyDashboard.jsx to use real faculty API (keep layout/sub-components); add loading/empty/error states.
      Files: frontend/src/pages/dashboard/FacultyDashboard.jsx
      Verify: `grep sample* FacultyDashboard.jsx` returns nothing; frontend build 0 errors.
- [ ] 24. Add `/academics/faculty/:id` route in `AppRoutes.jsx`.
      Files: frontend/src/routes/AppRoutes.jsx
      Verify: `cd /e/invoices/draft/rvs-erp/frontend && npm run build` — 0 errors; `npm test` passes.

## Final verification (all four commands must pass)

```
cd /e/invoices/draft/rvs-erp/backend && node -e "import('./src/app.js').then(()=>{console.log('imports ok');process.exit(0)}).catch(e=>{console.error(e);process.exit(1)})"
cd /e/invoices/draft/rvs-erp/backend && npm test
cd /e/invoices/draft/rvs-erp/frontend && npm run build
cd /e/invoices/draft/rvs-erp/frontend && npm test
```

Expected: 'imports ok' (exit 0); backend 13 tests pass; frontend build 0 errors; frontend tests pass.
