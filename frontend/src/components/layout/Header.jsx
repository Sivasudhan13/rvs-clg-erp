import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdMenu, MdNotifications, MdPerson, MdLock, MdLogout, MdKeyboardArrowDown } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';

const ACADEMIC_YEARS = ['2023-2024', '2024-2025', '2025-2026'];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Header({ onSidebarToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [academicYear, setAcademicYear] = useState('2024-2025');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const initials = getInitials(user?.firstName ? `${user.firstName} ${user.lastName ?? ''}` : user?.name ?? 'User');
  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : user?.name ?? 'User';
  const displayRole = user?.role
    ? user.role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : '';

  return (
    <header className="h-14 bg-white border-b border-[#E2E8F0] shadow-sm flex items-center px-4 gap-3 flex-shrink-0 z-30">
      {/* Left: Hamburger + Logo + Name */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onSidebarToggle}
          className="p-1.5 rounded-lg text-[#64748B] hover:bg-gray-100 hover:text-[#243047] transition-colors"
          aria-label="Toggle sidebar"
        >
          <MdMenu className="text-xl" />
        </button>

        <div className="flex items-center gap-2">
          {/* Logo circle */}
          <div className="w-8 h-8 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">RVS</span>
          </div>
          {/* College name — hidden on xs */}
          <span className="hidden sm:block text-sm font-semibold text-[#243047] whitespace-nowrap">
            RVS College of Engineering
          </span>
        </div>
      </div>

      {/* Center: Academic Year selector */}
      <div className="flex-1 flex justify-center">
        <select
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          className="text-sm border border-[#E2E8F0] rounded-lg py-1 px-2 bg-white text-[#243047] focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] transition-colors"
          aria-label="Academic year"
        >
          {ACADEMIC_YEARS.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Notification bell */}
        <button className="relative p-1.5 rounded-lg text-[#64748B] hover:bg-gray-100 hover:text-[#243047] transition-colors" aria-label="Notifications">
          <MdNotifications className="text-xl" />
          <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#DC2626] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            3
          </span>
        </button>

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg p-1 hover:bg-gray-100 transition-colors"
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">{initials}</span>
            </div>
            {/* Name + Role — hidden on mobile */}
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-[#243047] leading-tight">{displayName}</p>
              <p className="text-[10px] text-[#64748B] leading-tight">{displayRole}</p>
            </div>
            <MdKeyboardArrowDown className="hidden md:block text-base text-[#64748B]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-1 w-44 bg-white border border-[#E2E8F0] rounded-lg shadow-lg z-50 py-1 text-sm">
              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-[#243047] hover:bg-gray-100 transition-colors"
              >
                <MdPerson className="text-[#64748B]" />
                My Profile
              </Link>
              <Link
                to="/change-password"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-[#243047] hover:bg-gray-100 transition-colors"
              >
                <MdLock className="text-[#64748B]" />
                Change Password
              </Link>
              <hr className="border-[#E2E8F0] my-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-[#DC2626] hover:bg-red-50 transition-colors"
              >
                <MdLogout className="text-[#DC2626]" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
