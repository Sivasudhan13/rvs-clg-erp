import React, { useState, useCallback, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { navConfig } from '../../config/navigation.js';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import MegaMenu from './MegaMenu.jsx';
import Breadcrumbs from './Breadcrumbs.jsx';

/**
 * Returns the megaMenu array for the currently active nav item id.
 */
function getMegaMenuItems(menuId) {
  const item = navConfig.find((n) => n.id === menuId);
  return item?.megaMenu ?? [];
}

/**
 * Detect mobile viewport
 */
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  return isMobile;
}

export default function MainLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  // Sidebar: open by default on desktop, closed on mobile
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);

  // Sync sidebar default state when viewport changes
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const handleMenuClick = useCallback((menuId) => {
    setActiveMegaMenu((prev) => (prev === menuId ? null : menuId));
  }, []);

  const handleMegaClose = useCallback(() => {
    setActiveMegaMenu(null);
  }, []);

  const handleNavigate = useCallback(
    (path) => {
      navigate(path);
      setActiveMegaMenu(null);
      // On mobile, also close sidebar after navigation
      if (isMobile) setSidebarOpen(false);
    },
    [navigate, isMobile]
  );

  const activeMenuItems = activeMegaMenu ? getMegaMenuItems(activeMegaMenu) : [];

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F7F8]">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeMenu={activeMegaMenu}
        onMenuClick={handleMenuClick}
        user={user}
      />

      {/* Main content column */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Header */}
        <Header
          onSidebarToggle={() => setSidebarOpen((v) => !v)}
          sidebarOpen={sidebarOpen}
        />

        {/* MegaMenu overlay — positioned relative to this column */}
        <div className="relative flex-1 flex flex-col overflow-hidden">
          {activeMegaMenu && (
            <MegaMenu
              items={activeMenuItems}
              onClose={handleMegaClose}
              onNavigate={handleNavigate}
            />
          )}

          {/* Scrollable area below header */}
          <div className="flex flex-col flex-1 overflow-y-auto">
            <Breadcrumbs />
            <main className="flex-1 p-4 md:p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
