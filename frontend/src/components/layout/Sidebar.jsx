import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdSettings,
  MdMenuBook,
  MdBarChart,
  MdPeople,
  MdPerson,
  MdSchool,
  MdGroups,
  MdBook,
  MdCalendarMonth,
  MdHistory,
  MdKey,
  MdUpload,
  MdManageAccounts,
  MdPersonAdd,
  MdSegment,
  MdTune,
  MdAccountTree,
  MdAssignment,
  MdGavel,
  MdCorporateFare,
  MdAutoStories,
  MdSwapHoriz,
  MdCalendarToday,
  MdPlaylistAddCheck,
  MdUploadFile,
  MdAssignmentTurnedIn,
  MdFactCheck,
  MdLockOpen,
  MdHowToReg,
  MdLeaderboard,
  MdPersonPin,
  MdSchedule,
  MdEvent,
  MdGroupWork,
  MdTableChart,
  MdMeetingRoom,
  MdEventSeat,
  MdEventNote,
  MdScience,
  MdEdit,
  MdGrade,
  MdWarning,
  MdArrowUpward,
  MdConfirmationNumber,
  MdPeopleAlt,
  MdLibraryBooks,
  MdAdminPanelSettings,
  MdAnnouncement,
  MdChevronRight,
  MdClose,
  MdOndemandVideo,
  MdVerified,
} from 'react-icons/md';
import { navConfig } from '../../config/navigation.js';
import { hasPermission } from '../../config/permissions.js';

const iconMap = {
  MdDashboard,
  MdSettings,
  MdMenuBook,
  MdBarChart,
  MdPeople,
  MdPerson,
  MdSchool,
  MdGroups,
  MdBook,
  MdCalendarMonth,
  MdHistory,
  MdKey,
  MdUpload,
  MdManageAccounts,
  MdPersonAdd,
  MdSegment,
  MdTune,
  MdAccountTree,
  MdAssignment,
  MdGavel,
  MdCorporateFare,
  MdAutoStories,
  MdSwapHoriz,
  MdCalendarToday,
  MdPlaylistAddCheck,
  MdUploadFile,
  MdAssignmentTurnedIn,
  MdFactCheck,
  MdLockOpen,
  MdHowToReg,
  MdLeaderboard,
  MdPersonPin,
  MdSchedule,
  MdEvent,
  MdGroupWork,
  MdTableChart,
  MdMeetingRoom,
  MdEventSeat,
  MdEventNote,
  MdScience,
  MdEdit,
  MdGrade,
  MdWarning,
  MdArrowUpward,
  MdConfirmationNumber,
  MdPeopleAlt,
  MdLibraryBooks,
  MdAdminPanelSettings,
  MdAnnouncement,
  MdOndemandVideo,
  MdVerified,
};

const getIcon = (name) => iconMap[name] || MdDashboard;

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Sidebar({
  isOpen,
  onClose,
  activeMenu,
  onMenuClick,
  user,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : user?.name ?? 'User';
  const displayRole = user?.role
    ? user.role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : '';
  const initials = getInitials(displayName);

  const handleNavItem = (item) => {
    if (item.megaMenu) {
      onMenuClick(item.id);
    } else {
      navigate(item.path);
      onClose();
    }
  };

  const isActiveItem = (item) => {
    if (activeMenu === item.id) return true;
    if (!item.megaMenu && pathname.startsWith(item.path) && item.path !== '/') return true;
    return false;
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto
          flex flex-col bg-[#168447] text-white
          transition-all duration-300 ease-in-out flex-shrink-0
          ${isOpen ? 'w-60' : 'w-0 lg:w-16'}
          overflow-hidden
        `}
        aria-label="Main navigation"
      >
        {/* Top logo area */}
        <div className="flex items-center h-14 px-4 border-b border-white/20 gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center flex-shrink-0">
            <span className="text-[#168447] text-xs font-bold">RVS</span>
          </div>
          {isOpen && (
            <span className="text-sm font-semibold text-white whitespace-nowrap truncate">
              RVS ERP
            </span>
          )}
          {/* Close button on mobile */}
          {isOpen && (
            <button
              onClick={onClose}
              className="ml-auto p-1 rounded hover:bg-white/10 text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <MdClose className="text-xl" />
            </button>
          )}
        </div>

        {/* Navigation items */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-0.5 px-2">
            {navConfig
              .filter((item) => hasPermission(user?.role, item.permission))
              .map((item) => {
              const IconComp = getIcon(item.icon);
              const active = isActiveItem(item);

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavItem(item)}
                    className={`
                      flex items-center w-full rounded-lg transition-colors
                      ${isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-2.5'}
                      ${active
                        ? 'bg-[#116638] text-white'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }
                    `}
                    title={!isOpen ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    <IconComp className="text-xl flex-shrink-0" />
                    {isOpen && (
                      <>
                        <span className="text-sm font-medium flex-1 text-left whitespace-nowrap">
                          {item.label}
                        </span>
                        {item.megaMenu && (
                          <MdChevronRight
                            className={`text-base flex-shrink-0 transition-transform ${active ? 'rotate-90' : ''}`}
                          />
                        )}
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom user strip */}
        {isOpen && user && (
          <div className="border-t border-white/20 px-4 py-3 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                <span className="text-[#168447] text-xs font-bold">{initials}</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                <p className="text-[10px] text-white/70 truncate">{displayRole}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
