import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Package2, ShoppingCart, BarChart3, User, Pill, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, route: '/' },
  { id: 'inventory', label: 'Inventory', icon: Package2, route: '/inventory' },
  { id: 'sell', label: 'Sell', icon: ShoppingCart, route: '/sell' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics' },
  { id: 'profile', label: 'Profile', icon: User, route: '/profile' }
];

/**
 * DesktopSidebar Component
 * 
 * Sidebar navigation shown on lg+ breakpoints only.
 * - Fixed left side navigation
 * - Primary route access
 * - Logo and app name at top
 * - Hidden on mobile (show bottom nav instead)
 */
const DesktopSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, role } = useAuth();

  const getActiveTab = (): string => {
    const path = location.pathname;

    if (path === '/') return 'home';
    if (path.startsWith('/inventory') || path.startsWith('/edit-medicine') || path.startsWith('/add-medicine')) return 'inventory';
    if (path.startsWith('/sell')) return 'sell';
    if (path.startsWith('/analytics')) return 'analytics';
    if (path === '/profile') return 'profile';

    return 'home';
  };

  const activeTab = getActiveTab();

  // Show all nav items to all authenticated users
  const filteredNavItems = NAV_ITEMS;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 w-64 h-screen bg-white border-r border-gray-200 flex-col z-30">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Pill className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900">MediSort</h1>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{role}</p>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.route)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === item.id
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50'
              }`}
            title={item.label}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 space-y-4">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Sign Out</span>
        </button>
        <p className="text-xs text-center text-gray-400">v1.2</p>
      </div>
    </aside>
  );
};

export default DesktopSidebar;
