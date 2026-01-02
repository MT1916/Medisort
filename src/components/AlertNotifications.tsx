import React from 'react';
import { motion } from 'framer-motion';
import { useAlert } from '../context/AlertContext';
import { Bell } from 'lucide-react';

const AlertNotifications: React.FC = () => {
  const { unreadCount, openDrawer } = useAlert();

  return (
    <motion.button
      onClick={openDrawer}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title="Open alerts"
    >
      <Bell className="h-6 w-6 text-gray-700" />
      {unreadCount > 0 && (
        <motion.div
          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </motion.div>
      )}
    </motion.button>
  );
};

export default AlertNotifications;
