import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlert } from '../context/AlertContext';
import { AlertTriangle, Calendar, Package, X, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';

const AlertPanel: React.FC = () => {
  const { alerts, isDrawerOpen, closeDrawer, markAsRead, removeAlert, markAllAsRead, unreadCount } = useAlert();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'expired':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'expiring':
        return <Calendar className="h-5 w-5 text-amber-500" />;
      case 'lowStock':
        return <Package className="h-5 w-5 text-blue-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'expired':
        return {
          bg: 'bg-red-50',
          border: 'border-l-4 border-red-500',
          text: 'text-red-700',
          badge: 'bg-red-100 text-red-700',
        };
      case 'expiring':
        return {
          bg: 'bg-amber-50',
          border: 'border-l-4 border-amber-500',
          text: 'text-amber-700',
          badge: 'bg-amber-100 text-amber-700',
        };
      case 'lowStock':
        return {
          bg: 'bg-blue-50',
          border: 'border-l-4 border-blue-500',
          text: 'text-blue-700',
          badge: 'bg-blue-100 text-blue-700',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-l-4 border-gray-500',
          text: 'text-gray-700',
          badge: 'bg-gray-100 text-gray-700',
        };
    }
  };

  const getAlertTypeLabel = (type: string) => {
    switch (type) {
      case 'expired':
        return 'Critical';
      case 'expiring':
        return 'Warning';
      case 'lowStock':
        return 'Info';
      default:
        return 'Alert';
    }
  };

  const sortedAlerts = [...alerts].sort((a, b) => {
    // Sort by type priority first (expired > expiring > lowStock)
    const typePriority: { [key: string]: number } = { expired: 0, expiring: 1, lowStock: 2 };
    const priorityDiff = (typePriority[a.type] || 3) - (typePriority[b.type] || 3);
    if (priorityDiff !== 0) return priorityDiff;
    // Then by unread status
    if (a.read !== b.read) return a.read ? 1 : -1;
    // Then by timestamp (newest first)
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
          />

          {/* Slide-over Panel */}
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-lg z-50 flex flex-col"
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Alerts</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {alerts.length} total · {unreadCount} unread
                </p>
              </div>
              <button
                onClick={closeDrawer}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            {/* Actions */}
            {unreadCount > 0 && (
              <div className="px-6 py-3 bg-blue-50 border-b border-gray-200">
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  <CheckCheck className="h-4 w-4" />
                  Mark all as read
                </button>
              </div>
            )}

            {/* Alert List */}
            <div className="flex-1 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCheck className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
                  <p className="text-gray-500">No alerts at the moment. Everything is running smoothly.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {sortedAlerts.map((alert) => {
                    const colors = getAlertColor(alert.type);
                    const typelabel = getAlertTypeLabel(alert.type);
                    const timestamp = new Date(alert.timestamp);
                    const now = new Date();
                    const diffMs = now.getTime() - timestamp.getTime();
                    const diffMins = Math.floor(diffMs / 60000);
                    const diffHours = Math.floor(diffMs / 3600000);
                    const diffDays = Math.floor(diffMs / 86400000);

                    let timeAgo = format(timestamp, 'HH:mm');
                    if (diffMins < 60) {
                      timeAgo = `${diffMins}m ago`;
                    } else if (diffHours < 24) {
                      timeAgo = `${diffHours}h ago`;
                    } else if (diffDays < 7) {
                      timeAgo = `${diffDays}d ago`;
                    }

                    return (
                      <motion.div
                        key={alert.id}
                        className={`p-4 ${colors.bg} ${colors.border} ${!alert.read ? 'bg-opacity-100' : 'opacity-75'} transition-all hover:shadow-sm`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        onClick={() => !alert.read && markAsRead(alert.id)}
                      >
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 mt-0.5">{getAlertIcon(alert.type)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2 mb-1">
                              <h4 className={`font-semibold ${colors.text}`}>{alert.title}</h4>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${colors.badge}`}>
                                {typelabel}
                              </span>
                              {!alert.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                              )}
                            </div>
                            <p className={`text-sm ${colors.text} opacity-75`}>{alert.message}</p>
                            <p className="text-xs text-gray-500 mt-2">{timeAgo}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAlert(alert.id);
                            }}
                            className="flex-shrink-0 p-1 hover:bg-gray-300 hover:bg-opacity-30 rounded transition-colors"
                            title="Dismiss alert"
                          >
                            <X className="h-4 w-4 text-gray-400" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 border-t border-gray-200 bg-white p-4">
              <button
                onClick={closeDrawer}
                className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AlertPanel;
