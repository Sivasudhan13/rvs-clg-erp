# Implementation Plan — Phase 3 (Auth Hardening) & Phase 4 (Master Settings)

> Workspace root: `e:\invoices\draft\rvs-erp`  
> Backend src root: `e:\invoices\draft\rvs-erp\backend\src`  
> Frontend src root: `e:\invoices\draft\rvs-erp\frontend\src`  
> Build commands: `cd backend && npm run dev` / `cd frontend && npm run dev`  
> Test commands: `cd backend && npm test` / `cd frontend && npm test`

---

## CURRENT STATE SUMMARY (read before implementing)

### Backend — what already exists and is complete

| File | State |
|------|-------|
| `middleware/authenticate.js` | EXISTS — reads cookie + Bearer, verifies JWT, fetches user. **Needs changes**: JWT error handling (currently rethrows raw error — should catch `JsonWebTokenError`/`TokenExpiredError` and clear cookie + return structured 401), missing-token message should match spec. |
| `controllers/auth.controller.js` | EXISTS — login, logout, getMe, forgotPassword, changePassword all present. **Needs changes**: login should distinguish "deactivated" vs "invalid creds" in a controlled way; logout must also clear cookie with same `path` so it reliably clears; changePassword needs `confirmPassword` check; `getMe` already populates dept name+code. |
| `validators/auth.validator.js` | EXISTS — loginSchema (email+password min6), forgotPasswordSchema, changePasswordSchema (oldPassword + newPassword only). **Needs changes**: add `confirmPassword` field to `changePasswordSchema` with `.refine()` match check; strengthen `newPassword` with uppercase+number+special regex. |
| `routes/auth.routes.js` | EXISTS — all 5 required routes present and correctly wired with `authLimiter` and `authenticate`. No changes needed to route wiring. |
| `controllers/user.controller.js` | EXISTS — full CRUD: getAll, getById, create, update, toggleStatus, updateRole, uploadProfilePhoto, resetCredentials. **Needs changes**: `toggleUserStatus` must guard self-deactivate; `updateUserRole` must guard assigning `super_admin` unless actor is `super_admin`; `updateUser` guard for self-role-change already implicit (role stripped). |
| `validators/user.validator.js` | EXISTS — createUserSchema, updateUserSchema, updateRoleSchema. `createUserSchema` has `firstName min1` but spec says **min2**. `updateUserSchema` has no `.refine()` for "at least one field required". |
| `routes/user.routes.js` | EXISTS — all routes present. Route for `/:id/photo` uses `POST`, spec says `PATCH` — fix to `PATCH`. multer inline in routes file. |
| `controllers/department.controller.js` | EXISTS — full CRUD + toggleStatus. Matches spec. No changes needed. |
| `routes/department.routes.js` | EXISTS — matches spec. No changes needed. |
| `app.js` | EXISTS — `/uploads` static already served, all routes registered. **Needs**: register audit-log routes (item 17). |
| `models/User.js` | EXISTS — all fields present including `passwordResetRequired`. No changes. |
| `models/AuditLog.js` | EXISTS — action, entity, entityId, performedBy, ipAddress, userAgent, oldData, newData, timestamp. No changes. |
| `models/Department.js` | EXISTS — name, code, head, description, isActive. No changes. |
| **MISSING** | `middleware/upload.js` — multer logic is inline in user.routes.js; needs extraction to dedicated file. |
| **MISSING** | `controllers/auditLog.controller.js` — no audit log GET endpoint exists. |
| **MISSING** | `routes/auditLog.routes.js` — not registered. |

### Frontend — what already exists and is complete

| File | State |
|------|-------|
| `context/AuthContext.jsx` | EXISTS — getMe on mount, isLoading, login, logout, updateUser, hasRole, isAuthenticated. Matches spec fully. **Minor**: logout does not redirect to `/login` (redirect should happen in callers/interceptor). No changes needed. |
| `components/common/ProtectedRoute.jsx` | EXISTS — shows LoadingSpinner while loading, redirects `/login` if not authenticated, preserves `location` state. **Missing**: `requiredRoles` prop check with redirect to `/unauthorized`. |
| `routes/AppRoutes.jsx` | EXISTS — full routing tree already built. **Needs**: add `requiredRoles` prop to `ProtectedRoute` wrapping master-settings, academics, reports groups; add `/profile/change-password` and `/profile` routes already present as `/change-password` and `/profile`. Role-based `/dashboard` redirect needed. |
| `pages/auth/Login.jsx` | EXISTS — react-hook-form+zod, uses `useAuth().login`, navigates to `/dashboard` on success. **Missing**: read `location.state.from` to redirect to intended destination; distinguish "Account deactivated" vs generic error by checking `err.message`; no localStorage usage (already correct). |
| `services/api.js` | EXISTS — axios instance, 401 interceptor redirects to `/login` (skips /auth/me). No changes needed. |
| `services/authService.js` | EXISTS — login, logout, getMe, forgotPassword, changePassword. changePassword uses `POST` not `PATCH` — fix to `PATCH /api/auth/change-password`. |
| **MISSING** | `services/userService.js` — no file. |
| **MISSING** | `services/departmentService.js` — no file. |
| `pages/master-settings/ManagementDashboard.jsx` | EXISTS — hardcoded mock data, static activity table. Full replacement needed. |
| `pages/master-settings/UserList.jsx` | EXISTS — mock data, basic filters. Full replacement needed. |
| `pages/master-settings/EditUser.jsx` | EXISTS — mock data, no API calls. Full replacement needed. |
| `pages/master-settings/UserAudits.jsx` | EXISTS — EmptyState placeholder. Full replacement needed. |
| `pages/master-settings/CreateStaff.jsx` | EXISTS — EmptyState placeholder. Full replacement needed. |
| `pages/master-settings/SectionManagement.jsx` | EXISTS — EmptyState. Replace with sample table + "Coming in Phase 5" toast. |
| `pages/master-settings/InstitutionDetails.jsx` | EXISTS — EmptyState. Replace with localStorage form. |
| `pages/master-settings/ERPSettings.jsx` | EXISTS — EmptyState. Replace with localStorage form. |
| `pages/master-settings/LoginCredentials.jsx` | EXISTS — EmptyState. Replace with API-backed table. |
| **MISSING** | `pages/profile/UserProfile.jsx` — not at this path (exists as `pages/profile/MyProfile.jsx`). |
| **MISSING** | `pages/profile/ChangePassword.jsx` — not at this path (exists as `pages/profile/ChangePassword.jsx`? — check). |
| **MISSING** | `components/common/Toast.jsx` + `hooks/useToast.js` |
| **MISSING** | `components/common/Modal.jsx` |
| `components/common/ConfirmDialog.jsx` | EXISTS — fully functional, accessible, keyboard dismiss. No changes. |
| `components/common/StatusBadge.jsx` | EXISTS — needs role badge color expansion (super_admin=red, admin=orange, hod=purple, faculty=blue, student=green, staff=gray). |

---

## BACKEND-FIRST ITEMS (Items 1–17)

- [ ] 1. **Harden `authenticate.js` middleware — JWT error catch + cookie clear + structured 401**
  
  **What to change**: Wrap `jwt.verify()` in try/catch instead of rethrowing. On `JsonWebTokenError` or `TokenExpiredError`, call `res.clearCookie('token', { httpOnly: true, secure: ..., sameSite: 'lax' })` then return `res.status(401).json({ success: false, message: 'Session expired. Please log in again.', code: 'TOKEN_EXPIRED' })`. On missing token return `{ success: false, message: 'Authentication required', code: 'NO_TOKEN' }`. asyncHandler wraps the function so do NOT throw after calling `res.json()` — use `return` to stop execution.
  
  **File**: `backend/src/middleware/authenticate.js` (EXISTS — modify)  
  **Depends on**: nothing  
  **Verify**: `npm test` in backend passes; manually: send expired/malformed token cookie → expect 401 JSON with `code: 'TOKEN_EXPIRED'` and `Set-Cookie: token=; Max-Age=0`.

---

- [ ] 2. **Strengthen `auth.validator.js` — `changePasswordSchema` confirmPassword + regex**
  
  **What to change**: Replace the existing `changePasswordSchema` export with one that:
  - keeps `oldPassword: z.string().min(1)`
  - updates `newPassword` to: `z.string().min(8).regex(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/, 'Password must contain uppercase, number, and special character')`
  - adds `confirmPassword: z.string().min(1)`
  - adds `.refine((data) => data.newPassword === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })`
  
  All other exports (`loginSchema`, `registerSchema`, `forgotPasswordSchema`) already match spec — do NOT change them.
  
  **File**: `backend/src/validators/auth.validator.js` (EXISTS — modify)  
  **Depends on**: nothing  
  **Verify**: `npm test` in backend; also confirm `changePassword` controller still works with the extra field (it only reads `oldPassword`/`newPassword`, ignores `confirmPassword` — no controller change needed).

---

- [ ] 3. **Update `auth.controller.js` — login error distinction, logout path, changePassword confirmPassword awareness**
  
  Three sub-changes:
  
  a. **login**: After the existing deactivated check (`!user.isActive`), change the error message to `'Account deactivated. Contact your administrator.'` (distinct from generic `'Invalid email or password'`). The generic message stays for wrong email/password — this is already done. Confirm `setTokenCookie` uses consistent options. No structural change needed; verify the deactivated message is uniquely identifiable by the frontend.
  
  b. **logout**: Add `path: '/'` to `clearCookie` options so it matches the path the cookie was set on. Current: `res.clearCookie('token', { httpOnly, secure, sameSite })`. Change to: `res.clearCookie('token', { httpOnly: true, secure: NODE_ENV === 'production', sameSite: 'lax', path: '/' })`.
  
  c. **changePassword**: No change needed to controller logic — validator handles confirmPassword. Verify it routes to `PATCH` (not `POST`) — **auth.routes.js already uses `router.post` for change-password**; the spec says `POST /api/auth/change-password` — keep as `POST`. The frontend service must match.
  
  **File**: `backend/src/controllers/auth.controller.js` (EXISTS — minor modify)  
  **Depends on**: Item 2  
  **Verify**: `npm test`; POST /api/auth/login with deactivated account returns message containing "deactivated"; POST /api/auth/logout clears cookie.

---

- [ ] 4. **Update `user.validator.js` — firstName/lastName min2, updateUserSchema "at least one field" refine**
  
  **What to change**:
  - In `createUserSchema`: change `firstName: z.string().min(1)` → `z.string().min(2, 'First name must be at least 2 characters').trim()` and same for `lastName`.
  - In `updateUserSchema`: add `.refine((data) => Object.keys(data).some(k => data[k] !== undefined), { message: 'At least one field must be provided' })` at the end.
  - `updateRoleSchema` is already correct.
  
  **File**: `backend/src/validators/user.validator.js` (EXISTS — modify)  
  **Depends on**: nothing  
  **Verify**: `npm test`; POST /api/users with firstName "A" → 400 validation error.

---

- [ ] 5. **Guard business rules in `user.controller.js` — self-deactivate + super_admin role protection**
  
  **What to change**:
  
  a. **`toggleUserStatus`**: After `findById`, add: `if (user._id.toString() === req.user._id.toString()) { throw ApiError.badRequest('You cannot deactivate your own account'); }` before toggling.
  
  b. **`updateUserRole`**: After parsing `role` from body, add: `if (role === 'super_admin' && req.user.role !== 'super_admin') { throw ApiError.forbidden('Only super_admin can assign the super_admin role'); }`. Also add self-guard: `if (req.params.id === req.user._id.toString()) { throw ApiError.badRequest('You cannot change your own role'); }`.
  
  c. **`uploadProfilePhoto`** route in `user.routes.js` is `POST /:id/photo` — spec says `PATCH /:id/photo`. Change the route method to `router.patch('/:id/photo', ...)` in routes file.
  
  **Files**: `backend/src/controllers/user.controller.js` (EXISTS — modify), `backend/src/routes/user.routes.js` (EXISTS — modify)  
  **Depends on**: Item 4  
  **Verify**: `npm test`; PATCH /api/users/:ownId/status as self → 400; PATCH /api/users/:id/role with `role: 'super_admin'` from non-super_admin → 403.

---

- [ ] 6. **Extract multer config to `middleware/upload.js`**
  
  **What to create**: New file `backend/src/middleware/upload.js`. Move the multer `diskStorage`, `upload` instance (imageFilter, 2MB limit), and the `uploadProfilePhoto` multer setup from `user.routes.js` into this file. Export `uploadProfilePhoto` as a named export (the `upload.single('photo')` middleware).
  
  ```js
  // backend/src/middleware/upload.js
  import multer from 'multer';
  import path from 'path';
  import { fileURLToPath } from 'url';
  
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  
  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, path.join(__dirname, '..', '..', 'uploads', 'profiles'));
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `photo-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  });
  
  const imageFilter = (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  };
  
  const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: imageFilter });
  
  export const uploadProfilePhoto = upload.single('photo');
  ```
  
  Update `user.routes.js`: remove the inline multer code and import `uploadProfilePhoto` from `../middleware/upload.js`.
  
  **Files**: `backend/src/middleware/upload.js` (NEW), `backend/src/routes/user.routes.js` (EXISTS — modify)  
  **Depends on**: Item 5  
  **Verify**: `npm run dev` starts without errors; PATCH /api/users/:id/photo with an image file uploads successfully.

---

- [ ] 7. **Create `controllers/auditLog.controller.js` and `routes/auditLog.routes.js`, register in `app.js`**
  
  **`auditLog.controller.js`** — create `getAuditLogs` function:
  - Use `getPagination(req.query)` from `../utils/pagination.js`
  - Accept query params: `action`, `module` (maps to `entity` field on AuditLog), `actorUserId` (maps to `performedBy`), `startDate`, `endDate`, `search` (text search on `action` or actor name — use `populate` then filter, or add a `$regex` on `action`)
  - Build filter: `if (action) filter.action = action`, `if (actorUserId) filter.performedBy = actorUserId`, date range: `if (startDate || endDate) filter.createdAt = { ...(startDate && { $gte: new Date(startDate) }), ...(endDate && { $lte: new Date(endDate) }) }`
  - Query: `AuditLog.find(filter).populate('performedBy', 'firstName lastName email role').sort({ createdAt: -1 }).skip(skip).limit(limit)`
  - `AuditLog.countDocuments(filter)` in parallel
  - Return `paginatedResponse`
  
  **`routes/auditLog.routes.js`** — single route:
  ```js
  import { Router } from 'express';
  import { getAuditLogs } from '../controllers/auditLog.controller.js';
  import authenticate from '../middleware/authenticate.js';
  import authorize from '../middleware/authorize.js';
  
  const router = Router();
  router.get('/', authenticate, authorize('super_admin', 'admin'), getAuditLogs);
  export default router;
  ```
  
  **`app.js`** — add import and register:
  ```js
  import auditLogRoutes from './routes/auditLog.routes.js';
  // ...
  app.use('/api/audit-logs', auditLogRoutes);
  ```
  
  **Files**: `backend/src/controllers/auditLog.controller.js` (NEW), `backend/src/routes/auditLog.routes.js` (NEW), `backend/src/app.js` (EXISTS — modify)  
  **Depends on**: Items 1, 5  
  **Verify**: `npm test`; GET /api/audit-logs with admin token → paginated list; without token → 401.

---

## FRONTEND ITEMS (Items 8–30)

- [ ] 8. **Create `components/common/Toast.jsx` and `hooks/useToast.js` — ToastProvider in `main.jsx`**
  
  **Why**: 13 frontend pages need success/error/warning/info toasts. This shared component must exist before any page implementation.
  
  **`hooks/useToast.js`** — create a React context + hook:
  - State: `toasts` array, each `{ id, type, message, duration }` (duration default 4000ms)
  - Functions: `toast.success(msg)`, `toast.error(msg)`, `toast.warning(msg)`, `toast.info(msg)` — each push to array with unique `id = Date.now() + Math.random()`
  - Auto-dismiss: `useEffect` with `setTimeout` per toast entry; manual dismiss removes by id
  - Export: `ToastContext`, `ToastProvider`, `useToast` hook
  
  **`components/common/Toast.jsx`** — render the stack:
  - Fixed position: `fixed top-4 right-4 z-[9999] flex flex-col gap-2`
  - Per toast: rounded-lg, shadow-lg, colored left border by type (success=green, error=red, warning=amber, info=blue), dismiss button (×), slide-in animation via Tailwind `transition`
  - Colors matching existing palette: success uses `#168447`, error `#DC2626`, warning `#D97706`, info `#2563EB`
  - Import `useToast` to get `toasts` and `dismiss`
  
  **`main.jsx`** (or wherever `<App />` is rendered) — wrap with `<ToastProvider>`:
  ```jsx
  <ToastProvider>
    <App />
  </ToastProvider>
  ```
  First locate `main.jsx` at `frontend/src/main.jsx` and add the import + wrapper.
  
  **Files**: `frontend/src/hooks/useToast.js` (NEW), `frontend/src/components/common/Toast.jsx` (NEW), `frontend/src/main.jsx` (EXISTS — modify)  
  **Depends on**: nothing  
  **Verify**: `npm run dev` frontend starts; import and use `useToast` in any component → toast appears top-right.

---

- [ ] 9. **Create `components/common/Modal.jsx` — accessible, focus-trap, animated**
  
  **What to create**: A reusable modal component.
  - Props: `isOpen`, `onClose`, `title`, `children`, `size` ('sm'|'md'|'lg', default 'md'), `showCloseButton` (default true)
  - Backdrop: `fixed inset-0 bg-black/40 z-40`, click closes
  - Dialog panel: `fixed inset-0 z-50 flex items-center justify-center p-4`; inner div with max-width based on size, `bg-white rounded-xl shadow-xl`
  - Keyboard: `useEffect` listen `Escape` → `onClose`
  - Basic focus trap: on open, `focus()` the close button or first focusable child via `useRef`
  - Animation: `transition-all duration-200` with opacity/scale via conditional classes
  - Render via `createPortal(content, document.body)` — follow the same pattern as existing `ConfirmDialog.jsx`
  - Header: title text + optional close X button
  - Body: `children` rendered below header with padding
  
  **File**: `frontend/src/components/common/Modal.jsx` (NEW)  
  **Depends on**: nothing  
  **Verify**: `npm run dev`; import in any page and render `<Modal isOpen title="Test">` → modal appears, Escape closes it.

---

- [ ] 10. **Update `components/common/ProtectedRoute.jsx` — add `requiredRoles` prop**
  
  **What to change**: Add `requiredRoles` prop. After the `!isAuthenticated` check, add:
  ```jsx
  if (requiredRoles && requiredRoles.length > 0 && !hasRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }
  ```
  Destructure `hasRole` from `useAuth()`. Update the component signature: `export default function ProtectedRoute({ children, requiredRoles })`.
  
  **File**: `frontend/src/components/common/ProtectedRoute.jsx` (EXISTS — modify)  
  **Depends on**: nothing (AuthContext already has `hasRole`)  
  **Verify**: `npm run dev`; log in as `faculty` and navigate to `/master-settings/users` → redirected to `/unauthorized`.

---

- [ ] 11. **Update `routes/AppRoutes.jsx` — role-based `/dashboard`, `requiredRoles` on protected groups**
  
  **What to change**:
  
  a. **Role-based dashboard**: Replace `<Route path="/dashboard" element={<AdminDashboard />} />` with a `RoleDashboard` component that reads `user.role` from `useAuth()` and renders the appropriate dashboard:
  ```jsx
  function RoleDashboard() {
    const { user } = useAuth();
    if (user?.role === 'faculty' || user?.role === 'hod') return <FacultyDashboard />;
    return <AdminDashboard />;  // admin, super_admin, staff, student fall to admin
  }
  ```
  Import `useAuth` from `../../hooks/useAuth.js`.
  
  b. **Master settings routes**: Wrap the master-settings `<Route>` group in a nested `<Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin']} />}>` block inside the existing outer `<ProtectedRoute>` wrapper.
  
  c. **Academics routes**: Wrap in `<Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin', 'hod', 'faculty']} />}>`.
  
  d. **Reports routes**: Wrap in `<Route element={<ProtectedRoute requiredRoles={['super_admin', 'admin', 'hod', 'faculty']} />}>`.
  
  e. **Profile + generic dashboard**: Leave outside role-restricted wrappers (all authenticated users can access).
  
  **File**: `frontend/src/routes/AppRoutes.jsx` (EXISTS — modify)  
  **Depends on**: Items 10  
  **Verify**: `npm run dev`; faculty login sees FacultyDashboard at `/dashboard`; faculty visiting `/master-settings/users` → `/unauthorized`.

---

- [ ] 12. **Update `pages/auth/Login.jsx` — redirect to `location.state.from`, distinguish deactivated error**
  
  **What to change**:
  
  a. Import `useLocation` from `react-router-dom`. Add `const location = useLocation();` in component body.
  
  b. After successful login, change navigation:
  ```js
  const destination = location.state?.from?.pathname || '/dashboard';
  navigate(destination, { replace: true });
  ```
  
  c. In `onSubmit` catch, distinguish deactivated accounts:
  ```js
  const msg = err?.message || '';
  if (msg.toLowerCase().includes('deactivated')) {
    setServerError('Your account has been deactivated. Please contact the administrator.');
  } else {
    setServerError('Invalid email or password. Please try again.');
  }
  ```
  
  d. The submit button already has `disabled={isSubmitting}`. No localStorage used — already correct.
  
  **File**: `frontend/src/pages/auth/Login.jsx` (EXISTS — modify)  
  **Depends on**: Item 3 (backend deactivated message)  
  **Verify**: `npm run dev`; visiting `/master-settings/users` unauthenticated → redirected to `/login`; after login → redirected back to `/master-settings/users`; deactivated account → shows deactivated message.

---

- [ ] 13. **Fix `services/authService.js` — changePassword method to `PATCH`**
  
  **What to change**: The backend route is `POST /api/auth/change-password`. The spec for the service call says `PATCH`. Check the route file — `auth.routes.js` line: `router.post('/change-password', ...)`. **Decision**: keep the backend as `POST` (it already works) and update `authService.js` to use `api.post` (already correct — no change needed). The spec's "PATCH" refers to HTTP semantics preference; aligning to what the route actually serves is correct. **No change needed** if already using `api.post`.
  
  Additionally add an `updateProfile` export for future use:
  ```js
  export const updateProfile = (data) =>
    api.patch('/auth/profile', data).then((res) => res.data);
  ```
  
  **File**: `frontend/src/services/authService.js` (EXISTS — verify + minor add)  
  **Depends on**: nothing  
  **Verify**: `npm run dev`; change-password form submits without 404.

---

- [ ] 14. **Create `services/userService.js`**
  
  **What to create**: New file with all user API calls. Follow pattern from `authService.js` (use `api` from `./api.js`, return `res.data`).
  
  ```js
  import api from './api.js';
  
  export const getUsers = (params) =>
    api.get('/users', { params }).then((r) => r.data);
  
  export const getUserById = (id) =>
    api.get(`/users/${id}`).then((r) => r.data);
  
  export const createUser = (data) =>
    api.post('/users', data).then((r) => r.data);
  
  export const updateUser = (id, data) =>
    api.patch(`/users/${id}`, data).then((r) => r.data);
  
  export const toggleStatus = (id) =>
    api.patch(`/users/${id}/status`).then((r) => r.data);
  
  export const updateRole = (id, role) =>
    api.patch(`/users/${id}/role`, { role }).then((r) => r.data);
  
  export const uploadPhoto = (id, formData) =>
    api.patch(`/users/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  
  export const resetCredentials = (id) =>
    api.patch(`/users/${id}/reset-credentials`).then((r) => r.data);
  ```
  
  **File**: `frontend/src/services/userService.js` (NEW)  
  **Depends on**: nothing  
  **Verify**: Import in a component and call `getUsers()` → resolves with paginated response (once backend is running).

---

- [ ] 15. **Create `services/departmentService.js`**
  
  **What to create**: New file following the same pattern as `userService.js`.
  
  ```js
  import api from './api.js';
  
  export const getDepartments = (params) =>
    api.get('/departments', { params }).then((r) => r.data);
  
  export const getDepartmentById = (id) =>
    api.get(`/departments/${id}`).then((r) => r.data);
  
  export const createDepartment = (data) =>
    api.post('/departments', data).then((r) => r.data);
  
  export const updateDepartment = (id, data) =>
    api.patch(`/departments/${id}`, data).then((r) => r.data);
  
  export const toggleStatus = (id) =>
    api.patch(`/departments/${id}/status`).then((r) => r.data);
  ```
  
  **File**: `frontend/src/services/departmentService.js` (NEW)  
  **Depends on**: nothing  
  **Verify**: `npm run dev`; no import errors.

---

- [ ] 16. **Create `pages/profile/UserProfile.jsx` and `pages/profile/ChangePassword.jsx`**
  
  Note: `AppRoutes.jsx` already lazy-imports `MyProfile` from `pages/profile/MyProfile.jsx` and `ChangePassword` from `pages/profile/ChangePassword.jsx`. Check if these files exist:
  
  **`MyProfile.jsx`** — if it exists, read it first. If it is a placeholder, replace with: display card showing `user.firstName`, `user.lastName`, `user.email`, `user.role` (badge), `user.department?.name`, `user.lastLogin` (formatted with dayjs), `user.profilePhoto` (avatar). Read-only. Button "Change Password" that navigates to `/change-password`. Import `useAuth` for user data.
  
  **`ChangePassword.jsx`** — if it exists, read it first. If it is a placeholder, replace with: react-hook-form + zod schema matching `changePasswordSchema` (oldPassword, newPassword min8 + regex, confirmPassword). On submit call `authService.changePassword({ oldPassword, newPassword })`. On success: `useToast().toast.success('Password changed successfully')` + reset form. On error: `toast.error(err.message)`. Use `FormInput` component from `components/common/FormInput.jsx` for consistency.
  
  **Files**: `frontend/src/pages/profile/MyProfile.jsx` (check if exists — create/replace), `frontend/src/pages/profile/ChangePassword.jsx` (check if exists — create/replace)  
  **Depends on**: Items 8 (toast), 13 (authService)  
  **Verify**: `npm run dev`; `/profile` shows logged-in user info; `/change-password` form submits and shows toast.

---

- [ ] 17. **Expand `StatusBadge.jsx` to support role badges**
  
  **What to change**: Add role-specific styles to the `statusStyles` map:
  ```js
  // Role badges
  super_admin: 'bg-red-100 text-red-700',
  admin:       'bg-orange-100 text-orange-700',
  hod:         'bg-purple-100 text-purple-700',
  faculty:     'bg-blue-100 text-blue-700',
  student:     'bg-green-100 text-green-700',
  staff:       'bg-gray-100 text-gray-600',
  ```
  These are added to the existing object — no function signature change.
  
  **File**: `frontend/src/components/common/StatusBadge.jsx` (EXISTS — modify)  
  **Depends on**: nothing  
  **Verify**: `npm run dev`; render `<StatusBadge status="super_admin" />` → red badge.

---

- [ ] 18. **Replace `pages/master-settings/ManagementDashboard.jsx` — real API stats + audit log table**
  
  **What to replace**: The current file has hardcoded mock data and a static recent activity array. Replace entirely.
  
  **What to build**:
  - On mount, fetch in parallel:
    - `userService.getUsers({ limit: 1 })` for `total` count
    - `userService.getUsers({ role: 'faculty', limit: 1 })` for faculty count
    - `userService.getUsers({ role: 'student', limit: 1 })` for student count
    - `departmentService.getDepartments({ limit: 1 })` for dept count
    - `api.get('/audit-logs', { params: { limit: 8 } })` for recent audit logs
  - Use `useState` for each, `useEffect` on mount, try/catch with `toast.error`
  - Loading state: show `<LoadingSpinner />` on stat cards while loading
  - Stat cards: Total Users, Faculty, Students, Departments — use existing `StatCard` component
  - Recent Activity table: columns Action, Performed By (`performedBy.firstName + lastName`), Entity, Timestamp (dayjs `format('DD MMM YYYY HH:mm')`)
  - Quick action buttons: "Add User" → navigate to `/master-settings/create-staff`, "View All Users" → `/master-settings/users`, "View Audit Logs" → `/master-settings/user-audits`
  
  **Imports**: `useToast` from `../../hooks/useToast.js`, `userService`, `departmentService`, `api`, `dayjs`, `useNavigate`  
  **File**: `frontend/src/pages/master-settings/ManagementDashboard.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 14, 15  
  **Verify**: `npm run dev`; Management Dashboard shows real counts from API; audit log table shows recent entries.

---

- [ ] 19. **Replace `pages/master-settings/UserList.jsx` — paginated API table with debounced search**
  
  **What to replace**: Current file uses mock data. Replace entirely.
  
  **What to build**:
  - State: `users[]`, `total`, `page=1`, `limit=15`, `search=''`, `roleFilter=''`, `statusFilter=''`, `loading`, `error`
  - Debounced search: `useEffect` with `setTimeout(300ms)` that resets `page=1` and triggers fetch when `search` changes
  - Fetch function: `userService.getUsers({ page, limit, search, role: roleFilter, isActive: statusFilter })` — call on mount and on `page`/`roleFilter`/`statusFilter`/debounced-search changes
  - Table columns: `#` (row index), Avatar+Name col (avatar: if `profilePhoto` show `<img>`, else initials div matching existing EditUser style), Email, Role (`<StatusBadge status={user.role} />`), Status (`<StatusBadge status={user.isActive ? 'active' : 'inactive'} />`), Actions
  - Row actions: Edit (navigate to `/master-settings/users/:id/edit`), Toggle Status (`<ConfirmDialog>`), Reset Credentials (`<ConfirmDialog>`)
  - Toggle status: call `userService.toggleStatus(id)` on confirm, refresh list, `toast.success/error`
  - Reset credentials: call `userService.resetCredentials(id)` on confirm; if response has `data.tempPassword` (dev mode) show in a `<Modal>` with copy button; toast on done
  - Filter bar: `<SearchInput>` (existing component), role `<select>` (All/super_admin/admin/hod/faculty/student/staff), status `<select>` (All/Active/Inactive)
  - `<Pagination>` (existing component) at bottom
  - Empty/error states: use existing `<EmptyState>` and `<ErrorState>` components
  
  **Imports**: `useToast`, `userService`, `ConfirmDialog` (existing), `Modal` (Item 9), `StatusBadge`, `SearchInput`, `Pagination`, `EmptyState`, `ErrorState`, `LoadingSpinner`, `useNavigate`, `MdPersonAdd`, `MdEdit`, `MdBlock`, `MdKey`, `MdRefresh`  
  **File**: `frontend/src/pages/master-settings/UserList.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 9, 14, 17  
  **Verify**: `npm run dev`; user list loads from API; search filters results; toggle status shows confirm dialog; reset credentials shows temp password modal in dev.

---

- [ ] 20. **Replace `pages/master-settings/EditUser.jsx` — full API-backed create/edit form**
  
  **What to replace**: Current file uses sampleUser mock. Replace entirely.
  
  **What to build**:
  - Route params: `const { id } = useParams()` — if `id === 'new'` or route is `/create` then it is create mode; otherwise edit mode. Current route is `/master-settings/users/:id/edit` — all cases have an id.
  - On mount (edit mode): call `userService.getUserById(id)`, populate form with `reset(data.user)`, set `photoPreview` to `data.user.profilePhoto` if present
  - Form sections (3): Personal Information, Employment Information, Account Information — keep exact field layout from current file but wire to real API
  - Department `<select>`: fetch from `departmentService.getDepartments({ isActive: true })` on mount; populate options dynamically
  - Profile photo: on file select, store file in `useState`; on form submit, if new file selected, first call `userService.uploadPhoto(id, formData)`, then `userService.updateUser(id, textFields)`
  - On submit (edit): call `userService.updateUser(id, formData)` — strip `password`, `role` from body (role change is separate endpoint); `toast.success`; navigate back
  - Role change button (Account section): separate "Change Role" button that opens a `<Modal>` with role `<select>` — calls `userService.updateRole(id, role)` on confirm; only show if `hasRole(['super_admin', 'admin'])`
  - Reset Credentials button: opens `<ConfirmDialog>` → calls `userService.resetCredentials(id)` → shows temp password in `<Modal>` if dev
  - Cancel: `navigate(-1)`; Reset Form: `reset(originalData)`
  - Loading state while fetching user
  
  **Imports**: `useToast`, `userService`, `departmentService`, `Modal`, `ConfirmDialog`, `useAuth`, `useNavigate`, `useParams`, `react-hook-form`, `zod`  
  **File**: `frontend/src/pages/master-settings/EditUser.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 9, 14, 15  
  **Verify**: `npm run dev`; editing a user loads their data; saving calls PATCH /api/users/:id; profile photo upload works.

---

- [ ] 21. **Replace `pages/master-settings/UserAudits.jsx` — full audit log viewer**
  
  **What to replace**: Current file is an EmptyState placeholder. Replace entirely.
  
  **What to build**:
  - Fetch: `api.get('/audit-logs', { params: { page, limit: 20, action, startDate, endDate } })`
  - Filters: date range pickers (use `<input type="date">`) for startDate/endDate; action `<select>` (All, LOGIN, CREATE_USER, UPDATE_USER, DEACTIVATE_USER, ACTIVATE_USER, RESET_CREDENTIALS, UPDATE_ROLE)
  - Table columns: Timestamp (dayjs `format('DD MMM YYYY HH:mm:ss')`), Action (badge with color), Performed By (`performedBy.firstName lastName`), Entity, Entity ID (truncated)
  - Expandable row: clicking a row opens `<Modal>` showing raw JSON of `oldData`/`newData` formatted with `JSON.stringify(data, null, 2)` in a `<pre>` block
  - CSV export button: build CSV from current page data using `Array.prototype.map` + `join(',')` + `Blob` + `URL.createObjectURL` + anchor click. Columns: Timestamp, Action, Performed By, Entity, Entity ID
  - `<Pagination>` at bottom
  - Loading/empty/error states using existing components
  
  **Imports**: `useToast`, `api`, `Modal`, `Pagination`, `EmptyState`, `ErrorState`, `LoadingSpinner`, `dayjs`, `PageHeader`  
  **File**: `frontend/src/pages/master-settings/UserAudits.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 9, 7 (audit log backend route)  
  **Verify**: `npm run dev`; audit log table loads from GET /api/audit-logs; CSV export downloads a file; date filter narrows results.

---

- [ ] 22. **Replace `pages/master-settings/CreateStaff.jsx` — simplified create user form**
  
  **What to replace**: Current file is an EmptyState placeholder. Replace entirely.
  
  **What to build**: A focused create form — not the full 3-section EditUser complexity, just the essential fields.
  
  - Zod schema: `prefix` (optional), `firstName` (min2), `lastName` (min2), `email` (email), `password` (min8 + regex matching backend validator), `confirmPassword` (must match), `role` (enum), `department` (optional string ObjectId), `employeeId` (optional), `designation` (optional), `isActive` (boolean default true)
  - On submit: call `userService.createUser(data)` (omit `confirmPassword` from payload). On success: `toast.success('User created successfully')` + navigate to `/master-settings/users`. On error: `toast.error(err.message)`.
  - Department `<select>`: fetch from `departmentService.getDepartments({ isActive: true })` on mount
  - Show/hide password toggles on both password fields
  - Cancel button navigates to `/master-settings/users`
  - Use `FormInput` component (existing at `components/common/FormInput.jsx`) for text/email/password inputs
  
  **Imports**: `useToast`, `userService`, `departmentService`, `react-hook-form`, `zod`, `useNavigate`, `FormInput`, `PageHeader`  
  **File**: `frontend/src/pages/master-settings/CreateStaff.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 14, 15  
  **Verify**: `npm run dev`; form submits → user created in DB; navigate to `/master-settings/users` shows new user.

---

- [ ] 23. **Replace `pages/master-settings/SectionManagement.jsx` — sample table with Phase 5 toasts**
  
  **What to replace**: Current EmptyState. Replace with a basic table UI that shows "Coming in Phase 5" toasts.
  
  **What to build**:
  - Static sample data: `[{ id: 1, name: 'Section A', department: 'CSE', strength: 60, status: 'active' }, ...]` (3-4 rows)
  - Table with columns: Name, Department, Strength, Status, Actions
  - Add/Edit/Delete buttons in page header and row actions — on click: `toast.warning('Section Management is coming in Phase 5')` (use `useToast`)
  - `<StatusBadge>` for status column
  
  **Imports**: `useToast`, `PageHeader`, `StatusBadge`  
  **File**: `frontend/src/pages/master-settings/SectionManagement.jsx` (EXISTS — full replace)  
  **Depends on**: Item 8  
  **Verify**: `npm run dev`; clicking Add button shows warning toast.

---

- [ ] 24. **Replace `pages/master-settings/InstitutionDetails.jsx` — localStorage-backed form**
  
  **What to replace**: Current EmptyState. Replace with a full form.
  
  **What to build**:
  - Local storage key: `erp_institution_settings`
  - Fields: Institution Name, Short Name, Address (textarea), City, State, PIN Code, Phone, Email, Website, Logo Upload (file input with preview), Established Year, Affiliation/University, NAAC Grade
  - On mount: `JSON.parse(localStorage.getItem('erp_institution_settings') || '{}')` to pre-populate
  - Yellow info banner: `bg-yellow-50 border border-yellow-200 text-yellow-800` — "Settings are stored locally in your browser. They will be saved to the server in a future release."
  - Save button: `localStorage.setItem('erp_institution_settings', JSON.stringify(data))` + `toast.success('Settings saved locally')`
  - Reset button: `localStorage.removeItem('erp_institution_settings')` + reset form + `toast.info('Settings reset')`
  - Use `react-hook-form` (no zod needed — all fields optional)
  
  **Imports**: `useToast`, `react-hook-form`, `PageHeader`  
  **File**: `frontend/src/pages/master-settings/InstitutionDetails.jsx` (EXISTS — full replace)  
  **Depends on**: Item 8  
  **Verify**: `npm run dev`; fill form, Save → data persists on page refresh; Reset → form cleared.

---

- [ ] 25. **Replace `pages/master-settings/ERPSettings.jsx` — localStorage-backed settings form**
  
  **What to replace**: Current EmptyState. Replace with a tabbed/sectioned form.
  
  **What to build**:
  - Local storage key: `erp_base_settings`
  - Three sections (collapsible or tab-based):
    1. **Academic Settings**: Academic Year Format (`YYYY-YYYY`), Current Academic Year, Semester Type (Semester/Annual/Term), Max Students Per Section
    2. **System Settings**: Time Zone (select from common list), Date Format (`DD/MM/YYYY` | `MM/DD/YYYY` | `YYYY-MM-DD`), Items Per Page (10/15/25/50), Enable Audit Logs (toggle), Session Timeout (minutes)
    3. **Email Settings**: SMTP Host, SMTP Port, From Email, From Name, (password field with show/hide)
  - Yellow info banner same as InstitutionDetails
  - Save/Reset buttons with same localStorage pattern + toast
  - Use `react-hook-form`
  
  **Imports**: `useToast`, `react-hook-form`, `PageHeader`  
  **File**: `frontend/src/pages/master-settings/ERPSettings.jsx` (EXISTS — full replace)  
  **Depends on**: Item 8  
  **Verify**: `npm run dev`; settings persist on refresh; Reset clears them.

---

- [ ] 26. **Replace `pages/master-settings/LoginCredentials.jsx` — user table with reset password action**
  
  **What to replace**: Current EmptyState. Replace entirely.
  
  **What to build**:
  - Fetch user list: `userService.getUsers({ page, limit: 15, search })` with debounced search
  - Table columns: Name (avatar + full name), Email, Role (`<StatusBadge>`), Last Login (dayjs, "Never" if null), Status (`<StatusBadge isActive>`), Actions
  - Row action: "Reset Password" button → `<ConfirmDialog variant="warning" title="Reset Password" message="A temporary password will be generated...">`
  - On confirm: call `userService.resetCredentials(id)`. On success: if `data.tempPassword` exists (dev mode), open `<Modal title="Temporary Password">` showing the password in a styled `<code>` block with a copy-to-clipboard button. Always show `toast.success`.
  - Search input (`<SearchInput>`) and `<Pagination>`
  - Note: Do NOT display any actual passwords except the server-returned tempPassword in dev mode modal
  
  **Imports**: `useToast`, `userService`, `Modal`, `ConfirmDialog`, `StatusBadge`, `SearchInput`, `Pagination`, `EmptyState`, `ErrorState`, `LoadingSpinner`, `dayjs`, `PageHeader`  
  **File**: `frontend/src/pages/master-settings/LoginCredentials.jsx` (EXISTS — full replace)  
  **Depends on**: Items 8, 9, 14  
  **Verify**: `npm run dev`; list loads from API; reset password shows confirm dialog; dev mode shows temp password in modal.

---

## DEPENDENCY ORDER (sequential, no skipping)

```
Backend group (run together then verify):
  1 → 2 → 3 → 4 → 5 → 6 → 7

Frontend group (after backend works):
  8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24 → 25 → 26
```

Items 8, 9, 10, 13, 14, 15, 17 are independent of each other and can be batched together (they have no inter-dependencies). All page items (18–26) depend on the services (14, 15) and toast (8).

---

## KEY DECISIONS & RATIONALE

1. **No new backend models or packages needed**: All required models (User, Department, AuditLog) and packages (multer, zod, bcryptjs, jsonwebtoken, express-rate-limit) are already installed. The only structural gap is the missing `auditLog.controller.js` + route.

2. **`middleware/upload.js` extraction**: Multer config lives inline in `user.routes.js` today. Extracting it to `middleware/upload.js` follows the existing pattern (all other middleware is in the `middleware/` folder) and makes it reusable for future photo-upload endpoints.

3. **`changePassword` stays `POST` not `PATCH`**: The existing route is `POST /api/auth/change-password`. Changing it to `PATCH` would break the already-wired route and require both backend and frontend changes. Since the route already works and the spec's intent is just "update password," POST is acceptable (not a true REST resource creation). No change to route method.

4. **Role-based dashboard in `AppRoutes.jsx`**: A small inline `RoleDashboard` component inside the routes file is simpler than a separate file, keeps the routing logic co-located, and avoids an extra lazy-loaded chunk for trivial logic.

5. **`ConfirmDialog` reuse over new Modal for simple confirms**: `ConfirmDialog.jsx` already exists and is fully accessible. Modal.jsx is needed for richer content (temp password display, role change selects, JSON detail view). Build both; use `ConfirmDialog` for simple yes/no confirmations.

6. **localStorage for InstitutionDetails and ERPSettings**: These are explicitly scoped to localStorage by the spec (with a banner warning). No backend endpoint is created for them in this phase.

7. **`dayjs` for timestamps**: Already installed in both `frontend/package.json` and `backend/package.json`. Use it everywhere for date formatting — no new dependency.

8. **Toast over inline state**: Multiple pages currently use `useState(null)` for inline toast. Replacing with a central `useToast` hook gives consistent UX and eliminates per-component timer management. The ToastProvider wraps at `main.jsx` level.
