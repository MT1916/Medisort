import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Pill } from 'lucide-react';
import { useAlert } from '../context/AlertContext';

interface TopAppBarProps {
  notificationCount?: number;
}

/**
 * TopAppBar Component
 * 
 * Modern, accessible header for MediSort mobile app.
 * Key features:
 * - Safe-area aware (respects notch/status bar)
 * - Proper touch targets (48px minimum)
 * - Professional notification badge
 * - Clean visual hierarchy (brand blue, white text/icons)
 * - Responsive and dark-mode ready
 * - Shared across all pages in the app
 */
const TopAppBar: React.FC<TopAppBarProps> = ({ notificationCount = 0 }) => {
  const { isDrawerOpen, openDrawer, closeDrawer } = useAlert();

  // Badge text: limit to 99, show "99+" for larger counts
  const badgeText = notificationCount > 99 ? '99+' : String(notificationCount);
  const showBadge = notificationCount > 0;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-blue-600 to-blue-700 dark:from-blue-900 dark:to-blue-950 shadow-md"
      style={{
        paddingTop: 'max(12px, env(safe-area-inset-top))',
        paddingBottom: '12px'
      }}
    >
      {/* Main header content container */}
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between max-w-full">
        {/* Left: Logo + App Name */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* Logo mark: Medical capsule icon */}
          <div
            className="flex-shrink-0 w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center"
            aria-hidden="true"
          >
            <Pill className="w-5 h-5 text-blue-600" strokeWidth={2.5} />
          </div>

          {/* App name - always visible */}
          <span className="text-white font-semibold text-base tracking-tight">
            MediSort
          </span>
        </div>

        {/* Right: Action buttons (notification bell only) */}
        <div className="flex items-center gap-1">
          {/* Notification Bell Button */}
          <button
            onClick={() => isDrawerOpen ? closeDrawer() : openDrawer()}
            className="relative w-12 h-12 flex items-center justify-center rounded-lg hover:bg-blue-500 active:bg-blue-800 transition-colors duration-150 dark:hover:bg-blue-800 dark:active:bg-blue-700"
            aria-label={`Notifications ${notificationCount > 0 ? `(${notificationCount} new)` : ''}`}
            title="View alerts and notifications"
          >
            {/* Bell icon */}
            <Bell
              className="w-6 h-6 text-white"
              strokeWidth={1.5}
              aria-hidden="true"
            />

            {/* Notification Badge */}
            {showBadge && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="absolute top-2 right-2 flex items-center justify-center"
              >
                <span
                  className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full shadow-lg"
                  aria-live="polite"
                  role="status"
                >
                  {badgeText}
                </span>
              </motion.div>
            )}
          </button>
        </div>
      </div>

      {/* Subtle divider (alternative to shadow for minimal aesthetic) */}
      <div className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-20" />
    </header>
  );
};

export default TopAppBar;
