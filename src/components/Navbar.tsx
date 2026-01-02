import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pill, Home, PlusCircle, BarChart, Menu, X, Search, Bell, ShoppingCart, Zap } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { useAlertContext } from '../context/AlertContext';
import { motion } from 'framer-motion';

const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const { searchMedicines } = useMedicineContext();
  const { unreadCount, openDrawer } = useAlertContext();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    searchMedicines(query);
  };

  const toggleSearch = () => {
    setShowSearch(!showSearch);
    if (showSearch) {
      setSearchQuery('');
      searchMedicines('');
    }
  };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-blue-700 shadow-lg' : 'bg-blue-600'}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Pill className="h-8 w-8 mr-2 text-white" />
            <span className="font-bold text-xl text-white">MediSort</span>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {showSearch ? (
              <div className="relative mr-4">
                <input
                  type="text"
                  placeholder="Search medicines..."
                  className="w-64 px-4 py-1 pr-8 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={searchQuery}
                  onChange={handleSearch}
                  autoFocus
                />
                <button 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={toggleSearch}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button 
                className="text-white hover:bg-blue-700 px-3 py-2 rounded-full"
                onClick={toggleSearch}
              >
                <Search className="h-5 w-5" />
              </button>
            )}
            
            <Link to="/" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <Home className="h-5 w-5 mr-1" />
              <span>Home</span>
            </Link>
            <Link to="/inventory" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/inventory' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <Pill className="h-5 w-5 mr-1" />
              <span>Inventory</span>
            </Link>
            <Link to="/add-medicine" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/add-medicine' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <PlusCircle className="h-5 w-5 mr-1" />
              <span>Add Medicine</span>
            </Link>
            <Link to="/analytics" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/analytics' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <BarChart className="h-5 w-5 mr-1" />
              <span>Analytics</span>
            </Link>
            <Link to="/sell" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/sell' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <ShoppingCart className="h-5 w-5 mr-1" />
              <span>Sell</span>
            </Link>
            <Link to="/adjustments" className={`flex items-center px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors ${location.pathname === '/adjustments' ? 'bg-blue-700 font-medium' : 'text-white'}`}>
              <Zap className="h-5 w-5 mr-1" />
              <span>Adjust Stock</span>
            </Link>
            
            <button
              onClick={openDrawer}
              className="relative text-white hover:bg-blue-700 px-3 py-2 rounded-lg transition-colors group ml-2"
              title="Open alerts"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <motion.span
                  className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button 
              onClick={openDrawer}
              className="relative text-blue-600 p-2 rounded-full hover:bg-gray-100"
              title="Open alerts"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <motion.span
                  className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </button>
            <button 
              onClick={toggleSearch}
              className="text-blue-600 p-2 rounded-full hover:bg-gray-100 mr-2"
            >
              <Search className="h-5 w-5" />
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="text-blue-600 p-2 rounded-full hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search medicines..."
              className="w-full px-4 py-2 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              value={searchQuery}
              onChange={handleSearch}
              autoFocus
            />
            <button 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              onClick={toggleSearch}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <motion.div 
          className="md:hidden bg-blue-700"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link to="/" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <Home className="h-5 w-5 mr-3" />
                <span>Home</span>
              </div>
            </Link>
            <Link to="/inventory" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/inventory' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <Pill className="h-5 w-5 mr-3" />
                <span>Inventory</span>
              </div>
            </Link>
            <Link to="/add-medicine" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/add-medicine' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <PlusCircle className="h-5 w-5 mr-3" />
                <span>Add Medicine</span>
              </div>
            </Link>
            <Link to="/analytics" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/analytics' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <BarChart className="h-5 w-5 mr-3" />
                <span>Analytics</span>
              </div>
            </Link>
            <Link to="/sell" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/sell' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-3" />
                <span>Sell</span>
              </div>
            </Link>
            <Link to="/adjustments" className={`block px-3 py-2 rounded-lg text-base font-medium ${location.pathname === '/adjustments' ? 'bg-blue-800 text-white' : 'text-white hover:bg-blue-800'}`}>
              <div className="flex items-center">
                <Zap className="h-5 w-5 mr-3" />
                <span>Adjust Stock</span>
              </div>
            </Link>
          </div>
        </motion.div>
      )}

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-50">
        <div className="flex justify-around">
          <Link to="/" className={`flex flex-col items-center py-2 ${location.pathname === '/' ? 'text-blue-600' : 'text-gray-600'}`}>
            <Home className="h-6 w-6" />
            <span className="text-xs mt-1">Home</span>
          </Link>
          <Link to="/inventory" className={`flex flex-col items-center py-2 ${location.pathname === '/inventory' ? 'text-blue-600' : 'text-gray-600'}`}>
            <Pill className="h-6 w-6" />
            <span className="text-xs mt-1">Inventory</span>
          </Link>
          <Link to="/add-medicine" className={`flex flex-col items-center py-2 ${location.pathname === '/add-medicine' ? 'text-blue-600' : 'text-gray-600'}`}>
            <PlusCircle className="h-6 w-6" />
            <span className="text-xs mt-1">Add</span>
          </Link>
          <Link to="/analytics" className={`flex flex-col items-center py-2 ${location.pathname === '/analytics' ? 'text-blue-600' : 'text-gray-600'}`}>
            <BarChart className="h-6 w-6" />
            <span className="text-xs mt-1">Analytics</span>
          </Link>
          <Link to="/sell" className={`flex flex-col items-center py-2 ${location.pathname === '/sell' ? 'text-blue-600' : 'text-gray-600'}`}>
            <ShoppingCart className="h-6 w-6" />
            <span className="text-xs mt-1">Sell</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;