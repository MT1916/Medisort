import React, { createContext, useContext, useState, useCallback } from 'react';

export interface Alert {
  id: string;
  type: 'expired' | 'expiring' | 'lowStock' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  medicineId?: string;
  read: boolean;
}

interface AlertContextType {
  alerts: Alert[];
  unreadCount: number;
  isDrawerOpen: boolean;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp' | 'read'>) => void;
  removeAlert: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAllAlerts: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'timestamp' | 'read'>) => {
    const newAlert: Alert = {
      ...alert,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      read: false,
    };
    setAlerts(prev => [newAlert, ...prev].slice(0, 50)); // Keep last 50 alerts
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setAlerts(prev =>
      prev.map(alert => (alert.id === id ? { ...alert, read: true } : alert))
    );
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const openDrawer = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const markAllAsRead = useCallback(() => {
    setAlerts(prev => prev.map(alert => ({ ...alert, read: true })));
  }, []);



  const unreadCount = alerts.filter(alert => !alert.read).length;

  return (
    <AlertContext.Provider
      value={{
        alerts,
        unreadCount,
        isDrawerOpen,
        addAlert,
        removeAlert,
        markAsRead,
        markAllAsRead,
        clearAllAlerts,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </AlertContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAlertContext = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlertContext must be used within AlertProvider');
  }
  return context;
};
