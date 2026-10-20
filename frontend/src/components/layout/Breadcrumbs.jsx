import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MdChevronRight, MdHome } from 'react-icons/md';

/**
 * Convert a URL segment to a human-readable label.
 * e.g. "master-settings" -> "Master Settings"
 */
function formatSegment(segment) {
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();

  // Split path into non-empty segments
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  // Build breadcrumb items
  const crumbs = segments.map((seg, idx) => ({
    label: formatSegment(seg),
    path: '/' + segments.slice(0, idx + 1).join('/'),
    isLast: idx === segments.length - 1,
  }));

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 py-2 px-4 bg-white border-b border-[#E2E8F0] text-xs text-[#64748B]"
    >
      {/* Home link */}
      <Link
        to="/dashboard"
        className="flex items-center gap-0.5 hover:text-[#168447] transition-colors"
        aria-label="Home"
      >
        <MdHome className="text-sm" />
      </Link>

      {crumbs.map((crumb) => (
        <React.Fragment key={crumb.path}>
          <MdChevronRight className="text-sm flex-shrink-0" />
          {crumb.isLast ? (
            <span className="text-[#243047] font-medium" aria-current="page">
              {crumb.label}
            </span>
          ) : (
            <Link
              to={crumb.path}
              className="hover:text-[#168447] transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
