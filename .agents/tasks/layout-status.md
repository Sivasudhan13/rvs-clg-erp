# Layout and Common Components — Completion Status

**Status:** ✅ COMPLETE  
**Build:** ✅ PASSES (vite build, 108 modules, 0 errors)

---

## Files Created

### Common Components (`src/components/common/`)
- [x] `LoadingSpinner.jsx` — animated spinner, sm/md/lg sizes, fullPage variant
- [x] `EmptyState.jsx` — icon, title, description, optional action button
- [x] `ErrorState.jsx` — red icon, message, optional retry button
- [x] `StatusBadge.jsx` — pill badge for active/inactive/pending/enrolled/graduated/present/absent/late/excused/planned/completed/postponed
- [x] `ConfirmDialog.jsx` — React portal modal, danger/warning/info variants, Escape closes
- [x] `SearchInput.jsx` — controlled search with MdSearch icon, clear button
- [x] `Pagination.jsx` — page numbers with ellipsis, prev/next, "Showing X–Y of Z" info
- [x] `DataTable.jsx` — TanStack Table wrapper, sorting, loading, empty states, pagination
- [x] `FormInput.jsx` — react-hook-form compatible, label, error, required indicator
- [x] `SelectField.jsx` — styled select with label, options, error
- [x] `DateFilter.jsx` — date input with label
- [x] `ProtectedRoute.jsx` — redirects to /login if not authenticated, shows spinner while loading
- [x] `PermissionGate.jsx` — renders children only if user has path access or role

### Layout Components (`src/components/layout/`)
- [x] `Breadcrumbs.jsx` — parses pathname, clickable segments, current page highlighted
- [x] `PageHeader.jsx` — title, subtitle, actions slot
- [x] `Header.jsx` — 56px white header, hamburger, logo, college name, academic year selector, notifications bell, user dropdown (profile/change-password/logout)
- [x] `Sidebar.jsx` — 240px green sidebar, icon mapping, active state, mega menu arrow, mobile overlay, user info strip, collapses to icon-only
- [x] `MegaMenu.jsx` — multi-column grid overlay, category headings, icon+label items, active highlight, Escape+outside-click close
- [x] `MainLayout.jsx` — combines Header+Sidebar+MegaMenu+Breadcrumbs+Outlet, desktop/mobile responsive, sidebar state, mega menu state

### Dashboard Components (`src/components/dashboard/`)
- [x] `StatCard.jsx` — white card, icon, title, value, subtitle, trend badge
- [x] `FacultyProfile.jsx` — avatar, name/designation/dept, info rows with icons
- [x] `TimetableGrid.jsx` — striped table: Hour/Time/Course/Batch/Dept/Classroom, empty state
- [x] `MissingAttendanceChart.jsx` — Recharts horizontal BarChart, Scheduled (green) + Missing (red)
- [x] `LessonPlanChart.jsx` — Recharts vertical BarChart, Completed (green) + Pending (gray), percentage labels

### Layout Wrappers (`src/layouts/`)
- [x] `AuthLayout.jsx` — centered card, logo circle, college name, children
- [x] `DashboardLayout.jsx` — thin wrapper rendering `<MainLayout />`

### Updated
- [x] `src/App.jsx` — wired up ProtectedRoute + DashboardLayout + AuthLayout with placeholder pages

---

## Color Palette Applied
- Primary green: `#168447`
- Dark green: `#116638`
- White: `#FFFFFF`
- Main background: `#F5F7F8`
- Border: `#E2E8F0`
- Main text: `#243047`
- Secondary text: `#64748B`
- Error: `#DC2626`
- Warning: `#D97706`
