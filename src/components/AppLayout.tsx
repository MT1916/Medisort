import React, { useMemo } from 'react';
import { useAlert } from '../context/AlertContext';
import TopAppBar from './TopAppBar';
import BottomNavBar from './BottomNavBar';
import DesktopSidebar from './DesktopSidebar';

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * AppLayout Component
 * 
 * Responsive layout wrapper:
 * - Mobile: Top app bar + bottom navigation
 * - Desktop (lg+): Top app bar + left sidebar navigation
 * Calculates notification count from alerts
 */
const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { alerts } = useAlert();

  // Count unread alerts for notification badge
  const notificationCount = useMemo(() => {
    return alerts.length;
  }, [alerts]);

  return (
    <>
      <TopAppBar notificationCount={notificationCount} />
      <DesktopSidebar />
      {children}
      {/* Bottom nav hidden on lg+, visible on mobile */}
      <div className="lg:hidden">
        <BottomNavBar />
      </div>
    </>
  );
};

export default AppLayout;
