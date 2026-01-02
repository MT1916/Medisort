import React from 'react';
import { useLocation } from 'react-router-dom';
import { Home, Package2, ShoppingCart, BarChart3, User } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

const BOTTOM_NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, route: '/' },
  { id: 'inventory', label: 'Inventory', icon: Package2, route: '/inventory' },
  { id: 'sell', label: 'Sell', icon: ShoppingCart, route: '/sell' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics' },
  { id: 'profile', label: 'Profile', icon: User, route: '/profile' }
];

/**
 * BottomNavBar Component
 * 
 * Shared bottom navigation for all pages
 * - Fixed at bottom of screen
 * - Auto-detects active tab based on current route
 * - Consistent styling and spacing across all pages
 */
const BottomNavBar: React.FC = () => {
  const location = useLocation();

  // Determine active tab based on current route
  const getActiveTab = (): string => {
    const path = location.pathname;

    if (path === '/') return 'home';
    if (path.startsWith('/inventory')) return 'inventory';
    if (path.startsWith('/sell')) return 'sell';
    if (path.startsWith('/analytics')) return 'analytics';
    if (path.startsWith('/edit-medicine') || path.startsWith('/add-medicine')) return 'home'; // Treat these as home section
    if (path === '/profile') return 'profile';

    return 'home'; // Default to home
  };

  const activeTab = getActiveTab();

  // Show all nav items to all authenticated users
  const filteredNav = BOTTOM_NAV;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-16 z-40">
      <div className="h-16 px-2 flex items-center justify-around">
        {filteredNav.map((item) => (
          <a
            key={item.id}
            href={item.route}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-all ${activeTab === item.id
              ? 'text-blue-600 bg-blue-50'
              : 'text-gray-600 hover:bg-gray-100'
              }`}
            title={item.label}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs font-medium mt-0.5">{item.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavBar;
