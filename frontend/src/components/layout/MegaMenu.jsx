import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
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
  MdOndemandVideo,
  MdVerified,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import { canAccessPath } from '../../config/permissions.js';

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

/**
 * MegaMenu overlay. Renders a multi-column panel covering the main content area.
 *
 * Props:
 *   items     – array of { category, items[] } from navConfig megaMenu field
 *   onClose   – called when the menu should be dismissed
 *   onNavigate– called with path string; parent handles navigation + close
 */
export default function MegaMenu({ items = [], onClose, onNavigate }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Close on outside click — handled exclusively by the backdrop onClick below.
  // Removed the redundant document mousedown listener that caused onClose to fire
  // twice on the same outside click.

  if (!items || items.length === 0) return null;

  return (
    <div className="absolute left-0 right-0 top-0 bottom-0 z-40 pointer-events-none">
      {/* Semi-transparent backdrop behind the menu content */}
      <div
        className="absolute inset-0 bg-black/20 pointer-events-auto"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Menu panel */}
      <div
        className="absolute top-0 left-0 right-0 bg-white shadow-xl border-b border-[#E2E8F0] pointer-events-auto max-h-[80vh] overflow-y-auto"
        role="dialog"
        aria-label="Navigation menu"
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
          {items
            .map((group) => ({
              ...group,
              items: group.items.filter((item) => canAccessPath(user?.role, item.path)),
            }))
            .filter((group) => group.items.length > 0)
            .map((group) => (
            <div key={group.category}>
              {/* Category heading */}
              <h3 className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                {group.category}
              </h3>
              {/* Items */}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const IconComp = getIcon(item.icon);
                  const isActive = pathname.startsWith(item.path);

                  return (
                    <li key={item.path}>
                      <button
                        onClick={() => onNavigate(item.path)}
                        className={`flex items-center gap-2 w-full py-1.5 px-2 rounded text-sm text-left transition-colors
                          ${isActive
                            ? 'bg-[#168447]/10 text-[#168447] font-medium'
                            : 'text-[#243047] hover:bg-gray-100'
                          }`}
                      >
                        <IconComp
                          className={`text-base flex-shrink-0 ${isActive ? 'text-[#168447]' : 'text-[#168447]'}`}
                        />
                        <span className="leading-snug">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
