# Implementation Plan — College ERP Management System
## Phase 1 (Backend + Frontend Init) and Phase 2 (Frontend UI Shell)

---

## KEY CONSTRAINTS (apply to every item)
- ES modules everywhere: all JS files use `import`/`export`, `"type": "module"` in every `package.json`
- Tailwind CSS **v3** (not v4) — `tailwindcss@^3.4.0`
- All React component files use `.jsx` extension
- Every import must resolve to a real file (no TODO stubs that break the build)
- Color palette: primary `#168447`, dark `#116638`, bg `#F5F7F8`, border `#E2E8F0`, text `#243047`, muted `#64748B`
- No mixing CommonJS and ES modules

---

## PHASE 1 — Backend Initialization (`e:\invoices\draft\rvs-erp\backend`)

- [ ] 1. **Create `backend/package.json`**
      Set `"type": "module"`. Scripts: `"dev": "nodemon src/server.js"`, `"start": "node src/server.js"`, `"seed": "node scripts/seed.js"`, `"test": "vitest run"`. Dependencies: express, mongoose, dotenv, bcryptjs, jsonwebtoken, cookie-parser, cors, helmet, express-rate-limit, morgan, zod, multer, dayjs. DevDependencies: nodemon, vitest, supertest.
      Use pinned stable versions: express@^4.19.2, mongoose@^8.4.0, bcryptjs@^2.4.3, jsonwebtoken@^9.0.2, cookie-parser@^1.4.6, cors@^2.8.5, helmet@^7.1.0, express-rate-limit@^7.3.1, morgan@^1.10.0, zod@^3.23.8, multer@^1.4.5-lts.1, dayjs@^1.11.11, dotenv@^16.4.5.
      Files: `backend/package.json`
      Verify: `cd backend && npm install` completes without errors.

- [ ] 2. **Create `backend/.env.example` and `backend/.env`**
      `.env.example` lists all required variables with placeholder values. `.env` contains working development values.
      Variables: `NODE_ENV=development`, `PORT=5000`, `MONGO_URI=mongodb://localhost:27017/college_erp`, `JWT_SECRET=<random_64_char_string>`, `JWT_EXPIRES_IN=7d`, `COOKIE_EXPIRES_IN=7`, `FRONTEND_URL=http://localhost:5173`, `RATE_LIMIT_WINDOW_MS=900000`, `RATE_LIMIT_MAX=100`.
      Files: `backend/.env.example`, `backend/.env`
      Verify: Both files exist and `.env` is listed in `.gitignore`.

- [ ] 3. **Create `backend/.gitignore`**
      Include: `node_modules/`, `.env`, `dist/`, `*.log`, `uploads/`.
      Files: `backend/.gitignore`
      Verify: File exists.

- [ ] 4. **Create `backend/src/config/env.js`**
      Import dotenv and call `dotenv.config()`. Export a validated config object using zod: reads all env vars, throws a descriptive error if any required var is missing. Export named: `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_EXPIRES_IN`, `FRONTEND_URL`, `NODE_ENV`.
      Files: `backend/src/config/env.js`
      Verify: `node -e "import('./src/config/env.js').then(m => console.log('OK', m.PORT))"` in backend dir prints OK.

- [ ] 5. **Create `backend/src/config/database.js`**
      Export `connectDB` async function. Uses mongoose.connect with the MONGO_URI from env.js. Logs success or throws on failure. Use mongoose connection event listeners for connected/error/disconnected.
      Files: `backend/src/config/database.js`
      Verify: Module imports cleanly (syntax check with `node --input-type=module < src/config/database.js` or similar).

- [ ] 6. **Create backend utility files**
      Create four utility modules:

      **`src/utils/ApiError.js`**: Custom error class extending `Error`. Constructor: `(statusCode, message, errors = [], stack = "")`. Properties: `statusCode`, `message`, `errors`, `success: false`, `data: null`. Static methods: `badRequest(msg)`, `unauthorized(msg)`, `forbidden(msg)`, `notFound(msg)`, `internal(msg)`.

      **`src/utils/asyncHandler.js`**: Higher-order function wrapping an async route handler. Returns `(req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)`.

      **`src/utils/pagination.js`**: Export `getPagination(query)` that reads `page` and `limit` from query string (defaults: page=1, limit=10, max limit=100). Returns `{ skip, limit, page }`. Export `paginatedResponse(data, total, page, limit)` returning `{ data, pagination: { total, page, limit, totalPages, hasNextPage, hasPrevPage } }`.

      **`src/utils/dateHelpers.js`**: Uses dayjs. Export `formatDate(date, fmt = "DD MMM YYYY")`, `formatDateTime(date)`, `startOfDay(date)`, `endOfDay(date)`, `toUTC(date)`, `isValidDate(str)`.

      Files: `backend/src/utils/ApiError.js`, `backend/src/utils/asyncHandler.js`, `backend/src/utils/pagination.js`, `backend/src/utils/dateHelpers.js`
      Verify: `node --input-type=module` syntax checks pass for each file.

- [ ] 7. **Create backend middleware files**
      Create six middleware modules:

      **`src/middleware/errorHandler.js`**: Express error-handling middleware (4-arg). Handles `ApiError` instances vs generic errors. In development, includes stack trace. Always returns JSON `{ success, statusCode, message, errors }`.

      **`src/middleware/notFound.js`**: Catches unmatched routes, throws `ApiError.notFound("Route not found")`.

      **`src/middleware/authenticate.js`**: Verifies JWT from `req.cookies.token` or `Authorization: Bearer` header. On success sets `req.user = { id, role, email }`. On failure throws `ApiError.unauthorized`.

      **`src/middleware/authorize.js`**: Factory `authorize(...roles)` returns middleware that checks `req.user.role` against allowed roles. Throws `ApiError.forbidden` if not authorized.

      **`src/middleware/validateRequest.js`**: Factory `validateRequest(schema)` where schema is a zod object with optional `body`, `params`, `query` keys. Validates and replaces request data with parsed output. Passes `ApiError.badRequest` with zod error details on failure.

      **`src/middleware/rateLimiter.js`**: Creates and exports `generalLimiter` (RATE_LIMIT_WINDOW_MS / RATE_LIMIT_MAX from env) and `authLimiter` (15-min window, max 10) using express-rate-limit. Standard JSON error response.

      Files: all six files in `backend/src/middleware/`
      Verify: Each file has no syntax errors.

- [ ] 8. **Create all Mongoose models**
      Create one file per model. All use ES module `export default`. All include `timestamps: true`. Use `mongoose.Schema` and `mongoose.model`. Here are the schemas:

      **`User.js`**: Fields: `userId` (unique String), `userType` (enum: admin|faculty|student|staff), `prefix`, `firstName`, `middleName`, `lastName`, `gender`, `dateOfBirth` (Date), `email` (unique, lowercase), `altMobile`, `motherTongue`, `religion`, `caste`, `geoArea`, `profilePhoto` (String url), `employeeId` (unique sparse String), `department` (ref: Department), `designation`, `joiningDate` (Date), `employmentStatus`, `experience`, `reportingManager` (ref: User), `role` (enum: super_admin|admin|faculty|student|staff, default: staff), `password` (String, select: false), `isActive` (Boolean, default: true), `isLoginRequired` (Boolean, default: true), `lastLogin` (Date), `passwordResetRequired` (Boolean, default: false). Pre-save hook: hash password with bcryptjs if modified. Method: `comparePassword(candidate)`.

      **`Department.js`**: `name` (unique), `code` (unique), `head` (ref: User), `description`, `isActive` (default: true).

      **`AcademicYear.js`**: `name` (e.g. "2024-25"), `startDate` (Date), `endDate` (Date), `isCurrent` (Boolean, default: false). Pre-save: when setting isCurrent=true, unset isCurrent on all others.

      **`Regulation.js`**: `name`, `year` (Number), `department` (ref: Department), `description`, `isActive` (default: true).

      **`Program.js`**: `name`, `code` (unique), `department` (ref: Department), `degree`, `duration` (Number, years), `regulation` (ref: Regulation), `isActive` (default: true).

      **`Batch.js`**: `name`, `program` (ref: Program), `academicYear` (ref: AcademicYear), `startYear` (Number), `endYear` (Number), `currentSemester` (Number, default: 1), `isActive` (default: true).

      **`Student.js`**: `studentId` (unique), `user` (ref: User, unique), `batch` (ref: Batch), `rollNumber` (unique), `admissionDate` (Date), `admissionNumber` (unique), `guardianName`, `guardianPhone`, `address`, `bloodGroup`, `status` (enum: active|inactive|graduated|dropped, default: active).

      **`Faculty.js`**: `facultyId` (unique), `user` (ref: User, unique), `department` (ref: Department), `specialization`, `qualifications` ([String]), `publications` (Number, default: 0), `experience` (Number), `isClassAdvisor` (Boolean, default: false).

      **`Course.js`**: `code` (unique), `name`, `department` (ref: Department), `credits` (Number), `type` (enum: theory|lab|elective), `description`, `isActive` (default: true).

      **`ProgramCourse.js`**: `program` (ref: Program), `course` (ref: Course), `semester` (Number), `isElective` (Boolean, default: false). Compound unique index on `[program, course, semester]`.

      **`Timetable.js`**: `batch` (ref: Batch), `semester` (Number), `academicYear` (ref: AcademicYear), `day` (enum: Monday–Saturday), `period` (Number), `startTime` (String), `endTime` (String), `course` (ref: Course), `faculty` (ref: Faculty), `classroom` (String), `isActive` (default: true).

      **`Attendance.js`**: `date` (Date), `batch` (ref: Batch), `course` (ref: Course), `faculty` (ref: Faculty), `period` (Number), `academicYear` (ref: AcademicYear), `records` ([{ student: ref Student, status: enum present|absent|late|excused }]), `isFinalized` (Boolean, default: false). Compound unique index on `[date, batch, course, period]`.

      **`AttendanceRevision.js`**: `attendance` (ref: Attendance), `revisedBy` (ref: User), `reason`, `previousRecords` (Mixed), `newRecords` (Mixed), `revisedAt` (Date, default: now).

      **`LessonPlan.js`**: `faculty` (ref: Faculty), `course` (ref: Course), `batch` (ref: Batch), `academicYear` (ref: AcademicYear), `semester` (Number), `unitNumber` (Number), `unitTitle`, `topics` ([{ title, plannedDate: Date, completedDate: Date, status: enum planned|completed|postponed }]), `totalHours` (Number), `completedHours` (Number, default: 0).

      **`Assessment.js`**: `name`, `batch` (ref: Batch), `course` (ref: Course), `faculty` (ref: Faculty), `academicYear` (ref: AcademicYear), `semester` (Number), `type` (enum: internal|external|assignment|quiz), `maxMarks` (Number), `date` (Date), `isPublished` (Boolean, default: false).

      **`MarkEntry.js`**: `assessment` (ref: Assessment), `student` (ref: Student), `marksObtained` (Number), `remarks`, `isAbsent` (Boolean, default: false). Compound unique index on `[assessment, student]`.

      **`Classroom.js`**: `name` (unique), `building`, `floor`, `capacity` (Number), `type` (enum: classroom|lab|seminar_hall), `isActive` (default: true).

      **`AuditLog.js`**: `action` (String), `entity` (String), `entityId` (ObjectId), `performedBy` (ref: User), `ipAddress` (String), `userAgent` (String), `oldData` (Mixed), `newData` (Mixed), `timestamp` (Date, default: now). Index on `performedBy` and `timestamp`.

      Files: all 20 model files in `backend/src/models/`
      Verify: `node -e "import('./src/models/User.js')"` in backend dir (after mongoose is installed) prints no errors.

- [ ] 9. **Create auth controller and routes**
      **`src/controllers/auth.controller.js`**:
      - `register`: validate body (zod), hash password, create User, sign JWT, set HTTP-only cookie, return user without password.
      - `login`: find user by email (select +password), compare password, update lastLogin, sign JWT, set cookie, return user data.
      - `logout`: clear cookie, return success.
      - `getMe`: return `req.user` populated from DB (no password).
      - `forgotPassword`: generate 6-char temp password, hash and save, set passwordResetRequired=true, return temp password in response (dev only — in prod this would be email; mark with a comment).
      - `changePassword`: verify old password, hash new, save, clear passwordResetRequired.
      All use asyncHandler. Throw ApiError for business-rule failures.

      **`src/routes/auth.routes.js`**: Mount at `/api/auth`. Routes: POST `/register`, POST `/login`, POST `/logout`, GET `/me` (authenticate), POST `/forgot-password`, POST `/change-password` (authenticate). Apply authLimiter to login/register.

      Files: `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`
      Verify: Files have no syntax errors.

- [ ] 10. **Create User controller and routes**
       **`src/controllers/user.controller.js`**:
       - `getAllUsers`: paginated list with search (name, email, employeeId), filter by userType/role/isActive/department. Populate department.
       - `getUserById`: find by id, populate department and reportingManager.
       - `createUser`: admin-only, validates uniqueness of email and employeeId, creates user.
       - `updateUser`: admin-only, update allowed fields (not password, not role via this endpoint).
       - `updateUserRole`: super_admin-only, change role.
       - `toggleUserStatus`: admin-only, flip isActive.
       - `uploadProfilePhoto`: accept multipart via multer (memory storage, 2MB limit, images only), save file as base64 data URL or to uploads/ dir (static), update profilePhoto field.
       - `resetUserCredentials`: admin-only, set a temp password, set passwordResetRequired=true. Never return the hash.

       **`src/routes/user.routes.js`**: Mount at `/api/users`. All routes require authenticate. GET `/` and POST `/` require authorize('admin','super_admin'). PATCH `/:id/role` requires authorize('super_admin'). PATCH `/:id/status` and PATCH `/:id/reset-credentials` require authorize('admin','super_admin'). POST `/:id/photo` any authenticated user (own photo) or admin.

       Files: `backend/src/controllers/user.controller.js`, `backend/src/routes/user.routes.js`
       Verify: Files have no syntax errors.

- [ ] 11. **Create Department controller and routes**
       **`src/controllers/department.controller.js`**: CRUD for departments. getAllDepartments (no auth needed, public), getDepartmentById, createDepartment (admin), updateDepartment (admin), toggleDepartmentStatus (admin). Populate head field.
       **`src/routes/department.routes.js`**: Mount at `/api/departments`.
       Files: `backend/src/controllers/department.controller.js`, `backend/src/routes/department.routes.js`
       Verify: Files have no syntax errors.

- [ ] 12. **Create `backend/src/app.js`**
       Import and configure Express app:
       - helmet()
       - cors({ origin: FRONTEND_URL, credentials: true })
       - express.json({ limit: "10mb" })
       - express.urlencoded({ extended: true })
       - cookieParser()
       - morgan("dev") in development
       - generalLimiter on all /api routes
       - Mount routes: `/api/auth`, `/api/users`, `/api/departments`
       - Static serving: `express.static("uploads")`
       - notFound middleware after routes
       - errorHandler middleware last (must be 4-arg)
       Export `app` as default.
       Files: `backend/src/app.js`
       Verify: `node -e "import('./src/app.js').then(() => console.log('OK'))"` in backend dir.

- [ ] 13. **Create `backend/src/server.js`**
       Import app, connectDB, PORT from config. Call connectDB(), then app.listen(PORT). Graceful shutdown: handle SIGINT/SIGTERM to close mongoose connection and exit.
       Files: `backend/src/server.js`
       Verify: `cd backend && npm run dev` starts without crashing (may fail to connect to Mongo, but must not crash on syntax errors).

- [ ] 14. **Create `backend/scripts/seed.js`**
       Standalone script (run with `npm run seed`). Connects to DB, clears existing seed data, creates:
       - 1 super_admin user (email: admin@college.edu, password: Admin@123)
       - 3 departments (Computer Science, Electronics, Mechanical)
       - 1 current AcademicYear (2024-25)
       - 2 faculty users with Faculty documents
       - 5 student users with Student, Batch, Program documents
       Logs created records. Disconnects after.
       Files: `backend/scripts/seed.js`
       Verify: `cd backend && npm run seed` completes (requires running MongoDB).

---

## PHASE 1 — Frontend Initialization (`e:\invoices\draft\rvs-erp\frontend`)

- [ ] 15. **Create `frontend/package.json`**
       `"type": "module"`. Scripts: `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"`, `"test": "vitest run"`, `"test:ui": "vitest --ui"`. 
       Dependencies: react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.24.0, axios@^1.7.2, @tanstack/react-table@^8.19.2, react-hook-form@^7.52.1, @hookform/resolvers@^3.9.0, zod@^3.23.8, recharts@^2.12.7, dayjs@^1.11.11, lucide-react@^0.400.0.
       DevDependencies: vite@^5.3.3, @vitejs/plugin-react@^4.3.1, tailwindcss@^3.4.6, autoprefixer@^10.4.19, postcss@^8.4.39, vitest@^1.6.0, @vitest/ui@^1.6.0, @testing-library/react@^16.0.0, @testing-library/jest-dom@^6.4.6, @testing-library/user-event@^14.5.2, jsdom@^24.1.1.
       Files: `frontend/package.json`
       Verify: `cd frontend && npm install` completes without errors.

- [ ] 16. **Create Vite, Tailwind, and PostCSS config files**
       **`frontend/vite.config.js`**: 
       ```js
       import { defineConfig } from 'vite'
       import react from '@vitejs/plugin-react'
       export default defineConfig({
         plugins: [react()],
         server: { proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },
         test: { environment: 'jsdom', setupFiles: './src/test/setup.js', globals: true }
       })
       ```

       **`frontend/tailwind.config.js`** (use `export default` for ES module):
       ```js
       export default {
         content: ['./index.html', './src/**/*.{js,jsx}'],
         theme: {
           extend: {
             colors: {
               primary: { DEFAULT: '#168447', dark: '#116638' },
               erp: { bg: '#F5F7F8', border: '#E2E8F0', text: '#243047', muted: '#64748B' }
             },
             fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] }
           }
         },
         plugins: []
       }
       ```

       **`frontend/postcss.config.js`**:
       ```js
       export default {
         plugins: { tailwindcss: {}, autoprefixer: {} }
       }
       ```

       Files: `frontend/vite.config.js`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`
       Verify: Files exist with correct syntax.

- [ ] 17. **Create `frontend/index.html`**
       Standard Vite HTML entry. `<title>College ERP</title>`. Link Google Fonts Inter. `<div id="root"></div>`. Script tag pointing to `/src/main.jsx`.
       Files: `frontend/index.html`
       Verify: File exists with correct script src.

- [ ] 18. **Create `frontend/.env` and `frontend/.env.example`**
       `VITE_API_URL=http://localhost:5000/api`, `VITE_APP_NAME=College ERP`.
       Files: `frontend/.env`, `frontend/.env.example`
       Verify: Both files exist.

---

## PHASE 2 — Frontend Source (`e:\invoices\draft\rvs-erp\frontend\src`)

- [ ] 19. **Create `frontend/src/index.css`**
       Import Tailwind directives: `@tailwind base; @tailwind components; @tailwind utilities;`. Add base styles: `body { font-family: 'Inter', sans-serif; background-color: #F5F7F8; color: #243047; }`. Custom scrollbar (thin, green thumb). Utility class `.erp-card` (white bg, rounded, shadow-sm, border erp-border). `.erp-table th` styles. Focus ring override using primary green.
       Files: `frontend/src/index.css`
       Verify: File exists.

- [ ] 20. **Create `frontend/src/main.jsx`**
       Import React, ReactDOM, BrowserRouter, App, index.css. Render `<BrowserRouter><App /></BrowserRouter>` into `document.getElementById('root')`.
       Files: `frontend/src/main.jsx`
       Verify: File exists with correct imports.

- [ ] 21. **Create `frontend/src/config/navigation.js`**
       Export `navConfig` array. Each top-level entry: `{ id, label, icon (lucide component name as string), path, permission, children? }`. Children entries include `category` and `items[]`. Implement the full navigation structure:

       Top-level: Dashboard (`/dashboard`), Master Settings (`/master`), Academics (`/academics`), Reports (`/reports`).

       Master Settings children — Category A (User Settings): Management Dashboard `/master/management`, Admin Dashboard `/master/admin`, Login Credential Dashboard `/master/login-credentials`, Upload Profile `/master/upload-profile`, Users Profile Information `/master/users-profile`, Users Role Information `/master/users-role`, Create Staff Profile `/master/create-staff`. Category B (User Audits): User Audits Dashboard `/master/audits`. Category C (ERP Settings): Create Section `/master/sections`, ERP Base Settings `/master/erp-settings`, Institution Details `/master/institution`, Workflow Dashboard `/master/workflow`, Report Footer Responsibility `/master/report-footer`. Category D (Batch Reports): Batch Report Dashboard `/master/batch-reports`.

       Academics children — Category A (Student Profile): Hall Ticket `/academics/hall-ticket`. Category B (Students): Student List `/academics/students`, Student Promote `/academics/student-promote`. Category C (Annual Settings): Regulations `/academics/regulations`, Batches `/academics/batches`, Departments `/academics/departments`, Branches `/academics/branches`, Degrees `/academics/degrees`, Programs `/academics/programs`, Academic Term `/academics/academic-term`, Courses `/academics/courses`, Program-Courses `/academics/program-courses`. Category D (During Term): Faculty Dashboard `/academics/faculty-dashboard`, Faculty Swap `/academics/faculty-swap`, Academics `/academics/academics`, Lesson Plan `/academics/lesson-plan`, Upload Internal (Upload Inte) `/academics/upload-internal`, Internal Details `/academics/internal-details`, Timetable `/academics/timetable`, Attendance `/academics/attendance`, Revise Attendance `/academics/revise-attendance`, Student Attendance View `/academics/student-attendance`.

       Reports children: Attendance Report `/reports/attendance`, Marks Report `/reports/marks`, Batch Report `/reports/batch`, Faculty Report `/reports/faculty`.

       Files: `frontend/src/config/navigation.js`
       Verify: File exports `navConfig` array with all items.

- [ ] 22. **Create `frontend/src/config/permissions.js`**
       Export `PERMISSIONS` object mapping role names to arrays of allowed route path patterns. Roles: `super_admin` (all routes), `admin` (all master + academics), `faculty` (academics faculty routes + lesson plan + attendance + timetable), `student` (hall-ticket, own attendance view), `staff` (limited master). Export `ROLES` enum: `{ SUPER_ADMIN: 'super_admin', ADMIN: 'admin', FACULTY: 'faculty', STUDENT: 'student', STAFF: 'staff' }`.
       Files: `frontend/src/config/permissions.js`
       Verify: File exports both `PERMISSIONS` and `ROLES`.

- [ ] 23. **Create `frontend/src/context/AuthContext.jsx`**
       `createContext`. Provider component: state `{ user, isLoading, isAuthenticated }`. On mount, call `GET /api/auth/me` to restore session (set isLoading=true during). Expose: `login(credentials)` → calls authService.login, sets user; `logout()` → calls authService.logout, clears user; `updateUser(data)` → merge update to user state. Export `AuthContext` and `AuthProvider`. Use axios with `withCredentials: true`.
       Files: `frontend/src/context/AuthContext.jsx`
       Verify: File exists with no syntax errors.

- [ ] 24. **Create custom hooks**
       **`src/hooks/useAuth.js`**: `export default function useAuth()` — calls `useContext(AuthContext)`, throws if used outside provider.
       **`src/hooks/usePermissions.js`**: `export default function usePermissions()` — uses useAuth, returns `{ hasPermission(path), canAccess(route), userRole }`. Checks user.role against PERMISSIONS.
       **`src/hooks/useDebounce.js`**: `export default function useDebounce(value, delay = 500)` — standard debounce hook using useEffect + useState.
       Files: `frontend/src/hooks/useAuth.js`, `frontend/src/hooks/usePermissions.js`, `frontend/src/hooks/useDebounce.js`
       Verify: Files exist with correct exports.

- [ ] 25. **Create `frontend/src/services/api.js`**
       Create an axios instance with `baseURL: import.meta.env.VITE_API_URL`, `withCredentials: true`, `timeout: 10000`. Request interceptor: add `Content-Type: application/json`. Response interceptor: on 401 (and not /auth/login path), redirect to `/login` by clearing user context (use a custom event or exported setter). On other errors, normalize to `{ message, errors }` shape and re-throw. Export as default `api`.
       Files: `frontend/src/services/api.js`
       Verify: File exists.

- [ ] 26. **Create `frontend/src/services/authService.js`**
       Import api. Export: `login({ email, password })` → POST `/auth/login`, `logout()` → POST `/auth/logout`, `getMe()` → GET `/auth/me`, `forgotPassword(email)` → POST `/auth/forgot-password`, `changePassword({ oldPassword, newPassword })` → POST `/auth/change-password`.
       Files: `frontend/src/services/authService.js`
       Verify: File exists.

- [ ] 27. **Create `frontend/src/test/setup.js`**
       Import `@testing-library/jest-dom`. This is the vitest setup file referenced in vite.config.js.
       Files: `frontend/src/test/setup.js`
       Verify: File exists.

- [ ] 28. **Create common UI components — set 1 (primitives)**
       Each component is a functional React component exported as default.

       **`src/components/common/LoadingSpinner.jsx`**: Accepts `size` (sm/md/lg) and `className`. Renders an animated SVG or CSS spinner in primary green. Full-page variant when `fullPage` prop is true.

       **`src/components/common/EmptyState.jsx`**: Props: `title`, `description`, `icon`, `action` (optional button config). Centered layout, muted text, primary-colored icon.

       **`src/components/common/ErrorState.jsx`**: Props: `title`, `message`, `onRetry`. Shows error icon, message, optional retry button.

       **`src/components/common/StatusBadge.jsx`**: Props: `status` (active|inactive|present|absent|late|planned|completed|postponed|...). Maps status to Tailwind color classes. Returns a `<span>` with appropriate bg/text color.

       **`src/components/common/ConfirmDialog.jsx`**: Props: `isOpen`, `title`, `message`, `onConfirm`, `onCancel`, `variant` (danger|warning|info). Modal overlay with backdrop, title, message, Cancel and Confirm buttons. Uses React Portal (`document.body`).

       Files: 5 files in `frontend/src/components/common/`
       Verify: Files exist with no syntax errors.

- [ ] 29. **Create common UI components — set 2 (inputs and navigation)**

       **`src/components/common/SearchInput.jsx`**: Props: `value`, `onChange`, `placeholder`, `debounced` (boolean, uses useDebounce). Renders input with Search icon (lucide). Clearable with × button.

       **`src/components/common/Pagination.jsx`**: Props: `pagination` (the shape from paginatedResponse), `onPageChange`. Shows page numbers, prev/next buttons, page info ("Showing X–Y of Z"). Uses primary green for active page.

       **`src/components/common/DataTable.jsx`**: Wraps TanStack Table. Props: `columns` (column defs), `data`, `isLoading`, `emptyMessage`. Renders `<table>` with `thead`/`tbody`. Supports sorting by clicking headers. Shows LoadingSpinner while loading. Shows EmptyState when no data.

       **`src/components/common/FormInput.jsx`**: Controlled input. Props: `label`, `name`, `type` (default: text), `register` (RHF), `error`, `required`, `placeholder`, `className`. Renders label + input + error message. Input styled with Tailwind: border erp-border, focus:ring-primary.

       **`src/components/common/SelectField.jsx`**: Props: `label`, `name`, `options` ([{value, label}]), `register` (RHF), `error`, `required`, `placeholder`. Same styling as FormInput.

       **`src/components/common/DateFilter.jsx`**: Props: `startDate`, `endDate`, `onStartChange`, `onEndChange`. Two date inputs side by side with labels. Uses dayjs for formatting.

       Files: 6 files in `frontend/src/components/common/`
       Verify: Files exist with no syntax errors.

- [ ] 30. **Create routing guard components**

       **`src/components/common/ProtectedRoute.jsx`**: Uses useAuth. If isLoading: show LoadingSpinner. If not isAuthenticated: `<Navigate to="/login" state={{ from: location }} replace />`. Otherwise renders `<Outlet />`.

       **`src/components/common/PermissionGate.jsx`**: Props: `requiredPermission` (string path), `fallback` (node, default: null). Uses usePermissions. Renders children if hasPermission, else fallback.

       Files: `frontend/src/components/common/ProtectedRoute.jsx`, `frontend/src/components/common/PermissionGate.jsx`
       Verify: Files exist.

- [ ] 31. **Create layout components — Header**
       **`src/components/layout/Header.jsx`**:
       - White background, h-14, border-bottom erp-border, shadow-sm.
       - Left: hamburger menu button (toggles sidebar), college logo (green circle with initials), college name "College ERP" in primary-text font.
       - Center: Academic Year selector — a `<select>` styled as a compact dropdown (green bg, white text), populated from API or hardcoded years.
       - Right: notification bell icon with red badge count; user avatar (initials circle in primary green) with dropdown menu (View Profile, Change Password, Logout).
       - Props: `onSidebarToggle`, `sidebarOpen`.
       Files: `frontend/src/components/layout/Header.jsx`
       Verify: File exists.

- [ ] 32. **Create layout components — MegaMenu**
       **`src/components/layout/MegaMenu.jsx`**:
       - Props: `menuItem` (a nav item with children), `isOpen`, `onClose`.
       - Renders as an absolute-positioned panel below the triggering nav item (or as a fullwidth dropdown from the sidebar).
       - Groups children by `category`. Each category is a column with a bold category header and list of links.
       - Each link: icon + label. Active link highlighted in primary green bg.
       - Clicking a link navigates and calls onClose.
       - Closes on Escape key or click outside.
       - On mobile: renders as an accordion inside the sidebar drawer.
       Files: `frontend/src/components/layout/MegaMenu.jsx`
       Verify: File exists.

- [ ] 33. **Create layout components — Sidebar**
       **`src/components/layout/Sidebar.jsx`**:
       - Props: `isOpen`, `onClose` (for mobile drawer mode).
       - Desktop: fixed left side, w-56, full height, green bg (#168447), white text.
       - Mobile: off-canvas drawer with backdrop overlay, slide-in animation.
       - Renders navConfig items. Top-level items with no children: direct NavLink. Items with children: trigger MegaMenu on click.
       - Active route: white text + slightly darker green bg on the item.
       - Bottom: logged-in user name + role badge.
       Files: `frontend/src/components/layout/Sidebar.jsx`
       Verify: File exists.

- [ ] 34. **Create layout components — Breadcrumbs, PageHeader, MainLayout**
       **`src/components/layout/Breadcrumbs.jsx`**: Reads React Router's location, parses path segments into breadcrumb labels (lookup from navConfig), renders `Home > Master Settings > Users Profile` style. Last crumb is non-linked. Uses `>` separator.

       **`src/components/layout/PageHeader.jsx`**: Props: `title`, `subtitle`, `actions` (array of button configs: label, onClick, variant, icon). Renders a row with title on left and action buttons on right. Used at top of every page.

       **`src/components/layout/MainLayout.jsx`**: Assembles the application shell. State: `sidebarOpen` (default true on desktop, false on mobile). Renders: Header + Sidebar side by side, then `<main>` content area with Breadcrumbs + `<Outlet />`. Content area has `ml-56` on desktop (matches sidebar width), collapses on mobile. Background `#F5F7F8`. Overall min-height: 100vh.

       Files: `frontend/src/components/layout/Breadcrumbs.jsx`, `frontend/src/components/layout/PageHeader.jsx`, `frontend/src/components/layout/MainLayout.jsx`
       Verify: Files exist.

- [ ] 35. **Create Auth layout and pages**
       **`src/layouts/AuthLayout.jsx`**: Centered card layout. Green left panel with college name/logo/tagline. White right panel with `<Outlet />`. Responsive: stacks vertically on mobile.

       **`src/pages/auth/Login.jsx`**: Uses RHF + zod. Fields: email, password. Submit calls authService.login, navigates to `/dashboard` on success or to `location.state.from` if present. Shows inline errors. "Forgot password?" link. Shows LoadingSpinner on submit. Error toast/message on failure. Clean professional form with primary green submit button.

       **`src/pages/auth/ForgotPassword.jsx`**: Email field only. POST to forgotPassword. Shows a confirmation message with the temp password returned from dev API.

       Files: `frontend/src/layouts/AuthLayout.jsx`, `frontend/src/pages/auth/Login.jsx`, `frontend/src/pages/auth/ForgotPassword.jsx`
       Verify: Files exist.

- [ ] 36. **Create dashboard components**
       **`src/components/dashboard/StatCard.jsx`**: Props: `title`, `value`, `icon`, `change` (percentage string), `changeType` (up|down|neutral), `color`. Renders a white card with icon (colored bg circle), large value, title, and change indicator with arrow. Used in admin/faculty dashboards.

       **`src/components/dashboard/FacultyProfile.jsx`**: Props: `faculty` (object). Renders a card with profile photo (or initials fallback), name, department, designation, stats row (courses, students, publications). Used in Faculty Dashboard.

       **`src/components/dashboard/TimetableGrid.jsx`**: Props: `timetable` (array of day/period entries), `currentDay`. Renders a compact table: rows = time periods, columns = days (Mon-Sat). Highlights current day column. Each cell shows course code + room.

       **`src/components/dashboard/MissingAttendanceChart.jsx`**: Props: `data` (array of {course, percentage}). Renders a Recharts BarChart or RadialBarChart showing attendance % per course. Uses primary green color palette.

       **`src/components/dashboard/LessonPlanChart.jsx`**: Props: `data` (array of {unit, planned, completed}). Renders a Recharts stacked BarChart: planned vs completed hours per unit. Legend and tooltips.

       Files: 5 files in `frontend/src/components/dashboard/`
       Verify: Files exist.

- [ ] 37. **Create Admin Dashboard page**
       **`src/pages/dashboard/AdminDashboard.jsx`**:
       - Fetches summary stats from `/api/users?limit=1` (total count), departments, etc. Use local mock data if API endpoints not ready (mark with comment).
       - Renders PageHeader with title "Management Dashboard".
       - Stats row: Total Users, Total Students, Total Faculty, Active Batches — using StatCard.
       - Second row: Recent Activity list (latest 5 audit log entries — mock if needed) + Quick Actions panel (buttons: Create User, Create Department, View Reports).
       - Third row: a bar chart of department-wise student count (Recharts, mock data).
       Files: `frontend/src/pages/dashboard/AdminDashboard.jsx`
       Verify: File exists.

- [ ] 38. **Create Faculty Dashboard page**
       **`src/pages/dashboard/FacultyDashboard.jsx`**:
       - Renders PageHeader "Faculty Dashboard".
       - Two-column layout (3/4 + 1/4 split on desktop).
       - Left: FacultyProfile card at top, TimetableGrid below it, MissingAttendanceChart below that.
       - Right: StatCard row (Today's Classes, Students, Pending Lesson Plans), LessonPlanChart.
       - Use mock/sample data with clear `// TODO: replace with API call` comments.
       Files: `frontend/src/pages/dashboard/FacultyDashboard.jsx`
       Verify: File exists.

- [ ] 39. **Create Master Settings pages (10 pages)**
       Create functional page components for each Master Settings route. Each page wraps in a `<div className="p-6">`, uses PageHeader, and has real UI (not blank pages):

       **`src/pages/master/ManagementDashboard.jsx`**: Same as AdminDashboard (redirects or re-exports).

       **`src/pages/master/UsersProfile.jsx`**: Full user management page. PageHeader with "Users Profile Information" + "Create User" button. SearchInput + DataTable showing: Name, Email, Department, Role, Status (StatusBadge), Actions (Edit, Toggle Status). Pagination. Clicking Edit opens UserProfileForm.

       **`src/pages/master/UserProfileForm.jsx`**: The detailed edit user form described in section 6. Sections: Personal Info (all fields from section 6), Employment Info, Account Info. Uses RHF + zod schema matching all fields. Save Changes, Cancel, Reset Form buttons. File upload for profile photo (preview). Inline validation errors. Success/error toast-style notification. POST to create / PATCH to update.

       **`src/pages/master/UsersRole.jsx`**: Table of users with their current role. Inline role change dropdown for super_admin. Confirmation before changing. Filter by current role.

       **`src/pages/master/LoginCredentials.jsx`**: Table of users showing: Name, Email, Last Login, Password Reset Required, Account Status. Actions: Reset Credentials (shows modal with instructions, never shows password). Search and filter.

       **`src/pages/master/UploadProfile.jsx`**: Form for bulk or individual profile photo upload. File input accepting images. Preview grid. Submit uploads to API.

       **`src/pages/master/CreateStaff.jsx`**: Simplified version of UserProfileForm pre-configured for staff creation. Same validation. Different default userType.

       **`src/pages/master/UserAudits.jsx`**: DataTable showing AuditLog entries: Timestamp, Action, Entity, Performed By, IP Address. DateFilter for filtering by date range. Export to CSV button (client-side, using raw data).

       **`src/pages/master/ErpSettings.jsx`**: Form with institution name, address, phone, email, logo upload, academic year settings, timezone. Save button.

       **`src/pages/master/InstitutionDetails.jsx`**: Display and edit institution info — name, accreditation, address, contact. Tabbed layout (General | Contact | Accreditation).

       Files: 10 files in `frontend/src/pages/master/`
       Verify: Files exist with no syntax errors.

- [ ] 40. **Create Academics pages — Annual Settings**
       Create pages for each Academics Annual Settings route. Each has PageHeader + DataTable with Add/Edit/Delete actions. Use modals for create/edit forms. All forms use RHF + zod.

       **`src/pages/academics/Regulations.jsx`**: Manage academic regulations. Fields: Name, Year, Department, Description, Status. Table + modal form.

       **`src/pages/academics/Batches.jsx`**: Manage batches. Fields: Name, Program, Academic Year, Start Year, End Year, Current Semester, Status. Table + modal form.

       **`src/pages/academics/Departments.jsx`**: Manage departments (mirrors backend). Fields: Name, Code, Head (user select), Description, Status. Table + modal form.

       **`src/pages/academics/Branches.jsx`**: Static page listing branches (sub-departments). Similar structure to Departments.

       **`src/pages/academics/Degrees.jsx`**: Manage degree types (B.E., M.E., B.Sc., etc.). Simple table + modal.

       **`src/pages/academics/Programs.jsx`**: Manage academic programs. Fields: Name, Code, Department, Degree, Duration, Regulation, Status.

       **`src/pages/academics/AcademicTerm.jsx`**: Manage academic years/terms. Fields: Name, Start Date, End Date, Is Current. Setting a term as current must warn: "This will deactivate all other terms."

       **`src/pages/academics/Courses.jsx`**: Manage courses. Fields: Code, Name, Department, Credits, Type (theory|lab|elective), Description, Status.

       **`src/pages/academics/ProgramCourses.jsx`**: Map courses to programs. Fields: Program, Course, Semester, Is Elective. Table filtered by Program + Semester selectors.

       Files: 9 files in `frontend/src/pages/academics/`
       Verify: Files exist.

- [ ] 41. **Create Academics pages — During Term**
       Each page uses PageHeader and appropriate UI:

       **`src/pages/academics/Timetable.jsx`**: Week-grid view of timetable. Filters: Batch, Semester. Each cell shows Course + Faculty + Room. Edit mode allows drag-and-drop or inline editing (modal fallback). Add Period button.

       **`src/pages/academics/Attendance.jsx`**: Attendance entry form. Filters: Batch, Course, Date, Period. Renders a list of students with Present/Absent/Late radio/toggle per student. Submit button finalizes. Shows already-finalized badge if submitted.

       **`src/pages/academics/ReviseAttendance.jsx`**: Same as Attendance but for revisions. Loads existing attendance, shows diff, requires reason. Only accessible to admin or the faculty who marked it.

       **`src/pages/academics/StudentAttendance.jsx`**: Student-view attendance page. Shows per-course attendance percentage with color-coded status (< 75% red, >= 75% green). Bar chart using Recharts. Date range filter.

       **`src/pages/academics/LessonPlan.jsx`**: Lesson plan management for faculty. Filters: Course, Batch, Semester. Table of units with topics. Add Unit / Add Topic buttons. Topic rows: Title, Planned Date, Completed Date, Status (StatusBadge). Inline edit.

       **`src/pages/academics/FacultySwap.jsx`**: Form to swap one faculty's period with another. Dropdowns: Date, Period, From Faculty, To Faculty, Reason. Submit creates a swap record.

       **`src/pages/academics/UploadInternal.jsx`**: Upload marks file (CSV/Excel template). File input + template download link + validation preview before submitting.

       **`src/pages/academics/InternalDetails.jsx`**: View assessment details. Filter by Batch, Course, Assessment. Shows DataTable of students + marks. Export to CSV.

       **`src/pages/academics/HallTicket.jsx`**: Generate/view hall ticket for a student. Select student + exam. Preview card showing student photo, name, roll number, courses, exam schedule. Print button.

       **`src/pages/academics/StudentList.jsx`**: Full student list. DataTable: Roll No, Name, Batch, Program, Status (StatusBadge), Actions. Search, filter by batch/program/status. Pagination.

       **`src/pages/academics/StudentPromote.jsx`**: Bulk promotion tool. Select batch + current semester. Shows list of students with checkbox. Promote Selected button advances their semester/batch.

       Files: 11 files in `frontend/src/pages/academics/`
       Verify: Files exist.

- [ ] 42. **Create Reports pages**
       **`src/pages/reports/AttendanceReport.jsx`**: Filters: Batch, Course, Date Range. Shows attendance DataTable per student per course. Total % column. Export CSV button.
       **`src/pages/reports/MarksReport.jsx`**: Filters: Batch, Assessment. Shows marks DataTable. Pass/Fail status. Export CSV.
       **`src/pages/reports/BatchReport.jsx`**: Batch-wise summary. Select Academic Year. Shows all batches with student count, avg attendance, avg marks.
       **`src/pages/reports/FacultyReport.jsx`**: Faculty activity report. Shows per-faculty: courses taught, attendance marked %, lesson plan progress. Date range filter.
       Files: 4 files in `frontend/src/pages/reports/`
       Verify: Files exist.

- [ ] 43. **Create Error pages**
       **`src/pages/errors/NotFound.jsx`**: 404 page. Large "404", "Page Not Found" text, brief message, "Go to Dashboard" button.
       **`src/pages/errors/Unauthorized.jsx`**: 403 page. "Access Denied" text, message explaining insufficient permissions, "Go Back" button.
       Files: `frontend/src/pages/errors/NotFound.jsx`, `frontend/src/pages/errors/Unauthorized.jsx`
       Verify: Files exist.

- [ ] 44. **Create `frontend/src/App.jsx` with all routes**
       Import all pages and layout components. Define `AppRoutes`:

       ```
       /                    → redirect to /dashboard
       /login               → AuthLayout > Login
       /forgot-password     → AuthLayout > ForgotPassword
       / (ProtectedRoute)
         MainLayout
           /dashboard       → AdminDashboard (admin/super_admin) or FacultyDashboard (faculty)
           /master/management        → ManagementDashboard
           /master/admin             → AdminDashboard
           /master/login-credentials → LoginCredentials
           /master/upload-profile    → UploadProfile
           /master/users-profile     → UsersProfile
           /master/users-role        → UsersRole
           /master/create-staff      → CreateStaff
           /master/audits            → UserAudits
           /master/erp-settings      → ErpSettings
           /master/institution       → InstitutionDetails
           /master/sections          → ErpSettings (reuse with different tab or stub page)
           /master/workflow          → stub WorkflowDashboard page (simple "Coming Soon" component)
           /master/report-footer     → stub ReportFooter page
           /master/batch-reports     → stub BatchReports page
           /academics/hall-ticket    → HallTicket
           /academics/students       → StudentList
           /academics/student-promote → StudentPromote
           /academics/regulations    → Regulations
           /academics/batches        → Batches
           /academics/departments    → Departments
           /academics/branches       → Branches
           /academics/degrees        → Degrees
           /academics/programs       → Programs
           /academics/academic-term  → AcademicTerm
           /academics/courses        → Courses
           /academics/program-courses → ProgramCourses
           /academics/faculty-dashboard → FacultyDashboard
           /academics/faculty-swap   → FacultySwap
           /academics/lesson-plan    → LessonPlan
           /academics/upload-internal → UploadInternal
           /academics/internal-details → InternalDetails
           /academics/timetable      → Timetable
           /academics/attendance     → Attendance
           /academics/revise-attendance → ReviseAttendance
           /academics/student-attendance → StudentAttendance
           /reports/attendance       → AttendanceReport
           /reports/marks            → MarksReport
           /reports/batch            → BatchReport
           /reports/faculty          → FacultyReport
           *                         → NotFound
       /unauthorized                → Unauthorized
       ```

       Note: stub pages for `/master/sections`, `/master/workflow`, `/master/report-footer`, `/master/batch-reports` should be inline simple components directly in App.jsx (returning a div with Coming Soon text) rather than separate files, to keep things simple.

       Files: `frontend/src/App.jsx`
       Verify: `cd frontend && npm run build` completes with no errors.

- [ ] 45. **Final integration verification**
       Run the full build chain to confirm zero errors:
       - `cd backend && npm install` — packages installed
       - `cd frontend && npm install` — packages installed
       - `cd frontend && npm run build` — Vite build succeeds, no import errors
       - `cd backend && node --check src/app.js` — syntax clean
       Verify: All four commands succeed.

---

## FILE DEPENDENCY MAP (for ordering reference)

```
backend/package.json
  └─ backend/src/config/env.js
       └─ backend/src/config/database.js
backend/src/utils/* (no internal deps)
backend/src/middleware/* depends on utils/ApiError.js
backend/src/models/* depends on mongoose (no cross-model deps at import time)
backend/src/controllers/* depends on models + utils + middleware
backend/src/routes/* depends on controllers + middleware
backend/src/app.js depends on routes + middleware
backend/src/server.js depends on app.js + config/database.js

frontend/package.json
  └─ vite.config.js, tailwind.config.js, postcss.config.js
frontend/src/config/* (no deps)
frontend/src/context/AuthContext.jsx depends on services/authService.js
frontend/src/hooks/* depends on context + config
frontend/src/services/* depends on config/env vars
frontend/src/components/common/* depends on hooks
frontend/src/components/layout/* depends on common + config/navigation
frontend/src/pages/* depends on components + services + hooks
frontend/src/App.jsx depends on all pages + layouts + guards
```

---

## NOTES FOR THE CODING AGENT

1. **Never use `require()`** — everything is ES modules. Backend uses `"type":"module"`, frontend uses Vite's ESM.
2. **Tailwind v3 config**: `tailwind.config.js` must use `export default {}` syntax. The `content` array must cover `./index.html` and `./src/**/*.{js,jsx}`.
3. **Cookie auth**: JWT is stored in an HTTP-only cookie named `token`. Axios must send `withCredentials: true`. Express must set CORS to allow the specific frontend origin with `credentials: true`.
4. **Password field**: Mongoose User schema must have `select: false` on the password field. Controllers fetching users for login must explicitly use `.select('+password')`.
5. **Mongoose connection**: `mongoose.connect()` returns a promise. The `connectDB` function must be awaited in server.js before `app.listen()`.
6. **React Router v6**: Use `<Outlet />` inside layout components, not `{children}`. Use `<Navigate />` for redirects. `useNavigate()` for imperative navigation.
7. **TanStack Table v8**: Uses `useReactTable` hook with `getCoreRowModel`. Column defs use `accessorKey` or `accessorFn`.
8. **Recharts**: Import individual components (`BarChart`, `Bar`, `XAxis`, `YAxis`, `Tooltip`, `Legend`, `ResponsiveContainer`) — do not import the whole library.
9. **Lucide React**: Import individual icons (`import { Home, Users } from 'lucide-react'`).
10. **No hardcoded port in frontend**: Always use `import.meta.env.VITE_API_URL` for the API base URL.
11. **multer for file upload**: Use `multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter })` for profile photos. Write files to `backend/uploads/` and serve statically.
12. **zod for validation**: Backend uses `.parse()` or `.safeParse()`. validateRequest middleware uses `.safeParse()` and returns all field errors.
13. **Stub pages**: Any route without a dedicated page file should render a simple `<div>` with the page title and "Coming Soon" — do not use `null` returns or empty fragments that break routing.
