import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { useMedicineContext } from '../context/MedicineContext';
import { useAlert } from '../context/AlertContext';
import { Medicine } from '../types';
import {
  AlertTriangle,
  Calendar,
  Pill,
  TrendingUp,
  Search,
  ChevronRight,
  Barcode,
  Plus,
  ShoppingCart,
  Package,
  BarChart3,
  X,
  Minus,
  Clock,
  Check,
  AlertCircle
} from 'lucide-react';
import { parseISO, isBefore, format, differenceInDays } from 'date-fns';
import CountUp from 'react-countup';
import { motion } from 'framer-motion';

// Constants
const DASHBOARD_CARDS = [
  {
    title: "Total Medicines",
    icon: Pill,
    color: "#0B73D9",
    statusColor: "green",
    route: "/inventory"
  },
  {
    title: "Ready to Sell",
    icon: TrendingUp,
    color: "#2EA04E",
    statusColor: "green",
    route: "/inventory"
  },
  {
    title: "Low Stock",
    icon: AlertTriangle,
    color: "#F5A623",
    statusColor: "amber",
    route: "/inventory"
  },
  {
    title: "Expiring Soon",
    icon: Calendar,
    color: "#E05A4F",
    statusColor: "red",
    route: "/inventory"
  },
  {
    title: "Today's Sales",
    icon: ShoppingCart,
    color: "#0B73D9",
    statusColor: "blue",
    route: "/analytics"
  }
];

const QUICK_ACTIONS = [
  { label: 'Add Medicine', icon: Plus, color: '#0B73D9', route: '/add-medicine' },
  { label: 'Sell Medicine', icon: ShoppingCart, color: '#2EA04E', route: '/sell' },
  { label: 'Stock Update', icon: Package, color: '#F5A623', route: '/inventory' },
  { label: 'Analytics', icon: BarChart3, color: '#0B73D9', route: '/analytics' }
];

// TypeAhead Result Component
const TypeAheadResult = ({ medicine, onSelect }: { medicine: Medicine; onSelect: (m: Medicine) => void }) => {
  const expiryDate = parseISO(medicine.expiryDate);
  const daysToExpiry = differenceInDays(expiryDate, new Date());
  const isExpiringSoon = daysToExpiry < 30 && daysToExpiry > 0;
  const isExpired = daysToExpiry <= 0;

  return (
    <motion.button
      onClick={() => onSelect(medicine)}
      className="w-full text-left p-3 hover:bg-blue-50 border-b border-gray-100 last:border-0 transition-colors"
      whileHover={{ backgroundColor: '#F0F7FF' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 text-sm truncate">{medicine.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">Company: {medicine.company}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-900">₹{medicine.price}</p>
          {isExpired && <span className="text-xs font-bold text-red-600">Expired</span>}
          {isExpiringSoon && <span className="text-xs font-bold text-amber-600">Expiring</span>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-1">
        <span className="text-xs text-gray-600">{medicine.stock} in stock</span>
        <span className="text-xs text-gray-500">{format(expiryDate, 'MMM d, yy')}</span>
      </div>
    </motion.button>
  );
};

// Smart Search Bar Component
const SmartSearchBar = ({
  searchQuery,
  onSearchChange,
  typeAheadResults,
  onSelectMedicine,
  onBarcodeClick,
  isLoading
}: {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  typeAheadResults: Medicine[];
  onSelectMedicine: (m: Medicine) => void;
  onBarcodeClick: () => void;
  isLoading: boolean;
}) => {
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex items-center px-3 py-2.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
        <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => searchQuery && setShowResults(true)}
          placeholder="Search medicine name / batch / barcode…"
          className="flex-1 ml-2 bg-transparent outline-none text-sm placeholder-gray-400 text-gray-900"
          aria-label="Search medicines"
        />
        <button
          onClick={onBarcodeClick}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          title="Scan barcode"
        >
          <Barcode className="w-4 h-4 text-blue-600" />
        </button>
      </div>

      {/* Type-ahead Dropdown */}
      {showResults && (searchQuery || typeAheadResults.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-200 z-30 max-h-80 overflow-y-auto"
        >
          {isLoading && (
            <div className="p-4 text-center text-gray-500 text-sm">Loading...</div>
          )}
          {!isLoading && typeAheadResults.length > 0 ? (
            typeAheadResults.map(medicine => (
              <TypeAheadResult
                key={medicine.id}
                medicine={medicine}
                onSelect={(m) => {
                  onSelectMedicine(m);
                  setShowResults(false);
                }}
              />
            ))
          ) : !isLoading && searchQuery ? (
            <div className="p-4 text-center text-gray-500 text-sm">No medicines found</div>
          ) : null}
        </motion.div>
      )}
    </div>
  );
};

// KPI Card Component
const KPICard = ({ title, value, icon: Icon, color, onTap }: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  onTap: () => void;
}) => (
  <motion.button
    onClick={onTap}
    whileHover={{ y: -4, boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)' }}
    className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-left transition-all"
  >
    <div className="flex items-start justify-between gap-2 mb-2">
      <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}15` }}>
        <div style={{ color }}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="w-1 h-8 rounded-full" style={{ backgroundColor: color }}></div>
    </div>
    <p className="text-xs text-gray-600 font-medium">{title}</p>
    <p className="text-2xl font-bold text-gray-900 mt-1">
      <CountUp end={value} duration={1.2} separator="," />
    </p>
  </motion.button>
);

// Sell Sheet (Bottom Sheet Modal)
const SellSheet = ({ medicine, onClose, onSell, isOpen }: {
  medicine: Medicine | null;
  onClose: () => void;
  onSell: (m: Medicine, qty: number) => void;
  isOpen: boolean;
}) => {
  const [quantity, setQuantity] = useState(1);
  const [expiryWarning, setExpiryWarning] = useState('');

  useEffect(() => {
    if (medicine) {
      const expiryDate = parseISO(medicine.expiryDate);
      const daysToExpiry = differenceInDays(expiryDate, new Date());
      if (daysToExpiry <= 0) {
        setExpiryWarning('expired');
      } else if (daysToExpiry < 3) {
        setExpiryWarning('critical');
      } else if (daysToExpiry < 30) {
        setExpiryWarning('warning');
      } else {
        setExpiryWarning('');
      }
      setQuantity(1);
    }
  }, [medicine]);

  if (!isOpen || !medicine) return null;

  const totalPrice = medicine.price * quantity;
  const expiryDate = parseISO(medicine.expiryDate);
  const daysToExpiry = differenceInDays(expiryDate, new Date());

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 400 }}
        animate={{ y: 0 }}
        exit={{ y: 400 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full bg-white rounded-t-2xl shadow-2xl max-h-96 overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="font-bold text-gray-900">Sell Medicine</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Medicine Info */}
        <div className="p-4 border-b border-gray-200">
          <p className="text-lg font-bold text-gray-900">{medicine.name}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-gray-600">Company: {medicine.company}</span>
            <span className="text-sm font-semibold text-gray-900">₹{medicine.price}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{medicine.stock} units available</p>
        </div>

        {/* Expiry Warning */}
        {expiryWarning && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mx-4 mt-4 p-3 rounded-lg flex items-start gap-2 ${expiryWarning === 'expired'
              ? 'bg-red-50 border border-red-200'
              : expiryWarning === 'critical'
                ? 'bg-red-50 border border-red-200'
                : 'bg-amber-50 border border-amber-200'
              }`}
          >
            <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${expiryWarning === 'warning' ? 'text-amber-600' : 'text-red-600'
              }`} />
            <div className="text-xs">
              <p className={`font-semibold ${expiryWarning === 'warning' ? 'text-amber-900' : 'text-red-900'}`}>
                {expiryWarning === 'expired' && 'Medicine Expired'}
                {expiryWarning === 'critical' && 'Expiring in < 3 Days'}
                {expiryWarning === 'warning' && 'Expiring Soon'}
              </p>
              <p className={`text-xs mt-0.5 ${expiryWarning === 'warning' ? 'text-amber-700' : 'text-red-700'}`}>
                Expiry: {format(expiryDate, 'MMM d, yyyy')} ({daysToExpiry} days)
              </p>
            </div>
          </motion.div>
        )}

        {/* Quantity Selector */}
        <div className="p-4 border-b border-gray-200">
          <p className="text-sm font-medium text-gray-700 mb-3">Quantity</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.min(medicine.stock, parseInt(e.target.value) || 1))}
              className="flex-1 text-center border border-gray-200 rounded-lg py-2 font-semibold"
              min="1"
              max={medicine.stock}
            />
            <button
              onClick={() => setQuantity(Math.min(medicine.stock, quantity + 1))}
              disabled={quantity >= medicine.stock}
              className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Price Summary */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Subtotal</span>
            <span className="text-sm font-medium text-gray-900">₹{(medicine.price * quantity).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="text-lg font-bold text-blue-600">₹{totalPrice.toFixed(2)}</span>
          </div>
        </div>

        {/* CTA Button */}
        <div className="p-4 space-y-2">
          <button
            onClick={() => onSell(medicine, quantity)}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-md"
          >
            Sell Now
          </button>
          <button
            onClick={onClose}
            className="w-full bg-gray-200 text-gray-900 font-semibold py-3 rounded-xl hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Inventory Row Component
const InventoryRow = ({ medicine, onTap }: { medicine: Medicine; onTap: (m: Medicine) => void }) => {
  const expiryDate = parseISO(medicine.expiryDate);
  const daysToExpiry = differenceInDays(expiryDate, new Date());
  let expiryBadge = '';
  let expiryColor = '';

  if (daysToExpiry <= 0) {
    expiryBadge = 'Expired';
    expiryColor = 'bg-red-100 text-red-700';
  } else if (daysToExpiry < 3) {
    expiryBadge = 'Critical';
    expiryColor = 'bg-red-100 text-red-700';
  } else if (daysToExpiry < 30) {
    expiryBadge = 'Expiring';
    expiryColor = 'bg-amber-100 text-amber-700';
  }

  const stockStatus = medicine.stock < 5 ? 'low' : medicine.stock < 10 ? 'medium' : 'high';
  const stockColor = stockStatus === 'low' ? 'text-red-600' : stockStatus === 'medium' ? 'text-amber-600' : 'text-green-600';

  return (
    <motion.button
      onClick={() => onTap(medicine)}
      className="w-full bg-white border border-gray-200 rounded-lg p-3 text-left hover:shadow-md transition-all"
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
          <Pill className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 text-sm truncate">{medicine.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">Type: {medicine.type}</p>
          <div className="flex items-center gap-2 mt-2">
            {expiryBadge && <span className={`text-xs font-semibold px-2 py-0.5 rounded ${expiryColor}`}>{expiryBadge}</span>}
            {medicine.company && <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">{medicine.company}</span>}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className={`text-sm font-bold ${stockColor}`}>{medicine.stock}</p>
          <p className="text-xs text-gray-500">in stock</p>
        </div>
      </div>
    </motion.button>
  );
};

// Alerts Panel Component
const AlertsPanel = ({ expiringSoonCount, lowStockCount, todaysRevenue }: {
  expiringSoonCount: number;
  lowStockCount: number;
  todaysRevenue: number;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left flex items-center justify-between"
      >
        <h3 className="font-semibold text-gray-900">Alerts & Insights</h3>
        <ChevronRight className={`w-4 h-4 text-gray-600 transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </button>

      <motion.div
        initial={false}
        animate={{ height: expanded ? 'auto' : 0 }}
        className="overflow-hidden"
      >
        <div className="space-y-2 mt-3 pt-3 border-t border-gray-200">
          {expiringSoonCount > 0 && (
            <div className="flex items-center gap-2 p-2 bg-amber-50 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span className="text-sm text-amber-900">
                ⚠️ <strong>{expiringSoonCount}</strong> {expiringSoonCount === 1 ? 'medicine' : 'medicines'} expiring in 7 days
              </span>
            </div>
          )}
          {lowStockCount > 0 && (
            <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span className="text-sm text-red-900">
                📉 <strong>{lowStockCount}</strong> {lowStockCount === 1 ? 'item' : 'items'} low in stock
              </span>
            </div>
          )}
          {todaysRevenue > 0 && (
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
              <TrendingUp className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span className="text-sm text-green-900">
                📈 Today's revenue: <strong>₹{todaysRevenue.toFixed(2)}</strong>
              </span>
            </div>
          )}
          {expiringSoonCount === 0 && lowStockCount === 0 && (
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
              <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span className="text-sm text-green-900">All systems healthy!</span>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  const { medicines, refreshData } = useMedicineContext();
  const { addAlert } = useAlert();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeAheadResults, setTypeAheadResults] = useState<Medicine[]>([]);
  const [isLoadingTypeAhead, setIsLoadingTypeAhead] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [showSellSheet, setShowSellSheet] = useState(false);
  const [lastAlertCount, setLastAlertCount] = useState(0);
  const [todaysRevenue, setTodaysRevenue] = useState(0);

  // Memoized calculations for KPIs and alerts
  const {
    totalMedicines,
    sellableMedicines,
    lowStock,
    expiringSoon,
    expired,
    topHighDemand,
    topExpiring
  } = useMemo(() => {
    const totalMedicines = medicines.length;

    const today = new Date();
    const sellableMedicines = medicines.filter(medicine => {
      const expiryDate = parseISO(medicine.expiryDate);
      return !isBefore(expiryDate, today) && medicine.stock > 0;
    });

    const lowStock = medicines.filter(medicine => medicine.stock < 10);

    const expiringSoon = medicines.filter(medicine => {
      const expiryDate = parseISO(medicine.expiryDate);
      const days = differenceInDays(expiryDate, today);
      return days >= 0 && days <= 30;
    });

    const expired = medicines.filter(medicine => {
      const expiryDate = parseISO(medicine.expiryDate);
      return isBefore(expiryDate, today);
    });

    const topHighDemand = [...medicines]
      .sort((a, b) => b.stock - a.stock)
      .slice(0, 5);

    const topExpiring = [...medicines]
      .filter(m => {
        const exp = parseISO(m.expiryDate);
        return differenceInDays(exp, today) > 0;
      })
      .sort((a, b) => {
        const aExp = differenceInDays(parseISO(a.expiryDate), today);
        const bExp = differenceInDays(parseISO(b.expiryDate), today);
        return aExp - bExp;
      })
      .slice(0, 5);

    return {
      totalMedicines,
      sellableMedicines,
      lowStock,
      expiringSoon,
      expired,
      topHighDemand,
      topExpiring
    };
  }, [medicines]);

  // Handle search with type-ahead
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setIsLoadingTypeAhead(true);

    // Simulate debounced search
    setTimeout(() => {
      if (query.trim().length > 0) {
        const results = medicines.filter(medicine => {
          const lowerQuery = query.toLowerCase();
          return (
            medicine.name.toLowerCase().includes(lowerQuery) ||
            medicine.company.toLowerCase().includes(lowerQuery)
          );
        });
        setTypeAheadResults(results.slice(0, 8));
      } else {
        setTypeAheadResults([]);
      }
      setIsLoadingTypeAhead(false);
    }, 150);
  }, [medicines]);

  // Handle medicine selection from search
  const handleSelectMedicine = useCallback((medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setShowSellSheet(true);
    setSearchQuery('');
    setTypeAheadResults([]);
  }, []);

  // Handle sell action
  const handleSell = useCallback((medicine: Medicine, quantity: number) => {
    const saleAmount = medicine.price * quantity;
    setTodaysRevenue(prev => prev + saleAmount);

    addAlert({
      type: 'info',
      title: 'Sale Recorded',
      message: `Sold ${quantity} × ${medicine.name} for ₹${saleAmount.toFixed(2)}`
    });

    setShowSellSheet(false);
    setSelectedMedicine(null);
  }, [addAlert]);

  // Real-time alert generation
  useEffect(() => {
    const totalAlerts = expired.length + expiringSoon.length + lowStock.length;

    if (totalAlerts > lastAlertCount && totalAlerts > 0) {
      if (expired.length > 0) {
        addAlert({
          type: 'expired',
          title: `⚠️ ${expired.length} Medicine(s) Expired`,
          message: `Remove immediately from inventory`
        });
      }
      if (expiringSoon.slice(0, 2).length > 0) {
        addAlert({
          type: 'expiring',
          title: `📅 ${expiringSoon.length} Medicine(s) Expiring Soon`,
          message: `Check expiry dates regularly`
        });
      }
      if (lowStock.slice(0, 2).length > 0) {
        addAlert({
          type: 'lowStock',
          title: `📉 ${lowStock.length} Item(s) Low in Stock`,
          message: `Reorder soon`
        });
      }
      setLastAlertCount(totalAlerts);
    }
  }, [expired, expiringSoon, lowStock, lastAlertCount, addAlert]);

  const handleRefresh = useCallback(() => {
    refreshData();
  }, [refreshData]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(handleRefresh, 30000);
    return () => clearInterval(interval);
  }, [handleRefresh]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 20 }
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Main Content - with safe padding for fixed headers/footers */}
      <main className="pb-24 lg:pb-6 px-4 lg:px-8 max-w-2xl lg:max-w-full mx-auto">
        {/* Dashboard Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Medicine Inventory Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              {format(new Date(), 'MMMM d, yyyy')}
            </p>
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors font-medium text-sm"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              key={lastAlertCount}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </motion.div>
            Refresh Data
          </button>
        </div>

        {/* Smart Search Bar */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-6 lg:max-w-2xl"
        >
          <SmartSearchBar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            typeAheadResults={typeAheadResults}
            onSelectMedicine={handleSelectMedicine}
            onBarcodeClick={() => alert('Barcode scanner would open')}
            isLoading={isLoadingTypeAhead}
          />
        </motion.div>

        {/* KPI Cards - Responsive Layout */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          {/* Mobile: Horizontal Scroll */}
          <div className="lg:hidden overflow-x-auto pb-2 -mx-4 px-4">
            <div className="flex gap-3 min-w-min">
              {[
                { title: DASHBOARD_CARDS[0].title, value: totalMedicines, icon: DASHBOARD_CARDS[0].icon, color: DASHBOARD_CARDS[0].color },
                { title: DASHBOARD_CARDS[1].title, value: sellableMedicines.length, icon: DASHBOARD_CARDS[1].icon, color: DASHBOARD_CARDS[1].color },
                { title: DASHBOARD_CARDS[2].title, value: lowStock.length, icon: DASHBOARD_CARDS[2].icon, color: DASHBOARD_CARDS[2].color },
                { title: DASHBOARD_CARDS[3].title, value: expiringSoon.length, icon: DASHBOARD_CARDS[3].icon, color: DASHBOARD_CARDS[3].color },
                { title: DASHBOARD_CARDS[4].title, value: Math.floor(todaysRevenue), icon: DASHBOARD_CARDS[4].icon, color: DASHBOARD_CARDS[4].color }
              ].map((card) => (
                <motion.div key={card.title} variants={itemVariants} className="flex-shrink-0 w-40">
                  <KPICard
                    title={card.title}
                    value={card.value}
                    icon={card.icon}
                    color={card.color}
                    onTap={() => alert(`View ${card.title} details`)}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Desktop: Responsive Grid with Max Width */}
          <div className="hidden lg:grid lg:grid-cols-5 lg:gap-4 lg:max-w-6xl">
            {[
              { title: DASHBOARD_CARDS[0].title, value: totalMedicines, icon: DASHBOARD_CARDS[0].icon, color: DASHBOARD_CARDS[0].color },
              { title: DASHBOARD_CARDS[1].title, value: sellableMedicines.length, icon: DASHBOARD_CARDS[1].icon, color: DASHBOARD_CARDS[1].color },
              { title: DASHBOARD_CARDS[2].title, value: lowStock.length, icon: DASHBOARD_CARDS[2].icon, color: DASHBOARD_CARDS[2].color },
              { title: DASHBOARD_CARDS[3].title, value: expiringSoon.length, icon: DASHBOARD_CARDS[3].icon, color: DASHBOARD_CARDS[3].color },
              { title: DASHBOARD_CARDS[4].title, value: Math.floor(todaysRevenue), icon: DASHBOARD_CARDS[4].icon, color: DASHBOARD_CARDS[4].color }
            ].map((card) => (
              <motion.div key={card.title} variants={itemVariants}>
                <KPICard
                  title={card.title}
                  value={card.value}
                  icon={card.icon}
                  color={card.color}
                  onTap={() => alert(`View ${card.title} details`)}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions Grid - Mobile: 2 cols, Desktop: 4 cols */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <a
                  key={action.label}
                  href={action.route}
                  className="flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all"
                  style={{
                    borderTopWidth: '3px',
                    borderTopColor: action.color
                  }}
                >
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${action.color}15` }}>
                    <Icon className="w-6 h-6" style={{ color: action.color }} />
                  </div>
                  <span className="text-xs font-medium text-gray-900 text-center">{action.label}</span>
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* Alerts & Insights Panel */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mb-6 lg:max-w-2xl"
        >
          <AlertsPanel
            expiringSoonCount={expiringSoon.length}
            lowStockCount={lowStock.length}
            todaysRevenue={todaysRevenue}
          />
        </motion.div>

        {/* Inventory Snapshots - Mobile: Vertical, Desktop: Two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Inventory Snapshot - High Demand */}
          {topHighDemand.length > 0 && (
            <motion.div
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">High in Stock</h3>
                <a href="/inventory" className="text-xs text-blue-600 font-medium hover:text-blue-700">View All →</a>
              </div>
              <div className="space-y-2">
                {topHighDemand.map((medicine) => (
                  <InventoryRow
                    key={medicine.id}
                    medicine={medicine}
                    onTap={handleSelectMedicine}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Inventory Snapshot - Near Expiry */}
          {topExpiring.length > 0 && (
            <motion.div
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Near Expiry
                </h3>
                <a href="/inventory" className="text-xs text-blue-600 font-medium hover:text-blue-700">View All →</a>
              </div>
              <div className="space-y-2">
                {topExpiring.map((medicine) => (
                  <InventoryRow
                    key={medicine.id}
                    medicine={medicine}
                    onTap={handleSelectMedicine}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Empty State */}
        {medicines.length === 0 && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="text-center py-12"
          >
            <Pill className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No medicines in inventory</p>
            <a href="/add-medicine" className="text-blue-600 text-sm font-medium mt-2 inline-block hover:text-blue-700">
              Add your first medicine →
            </a>
          </motion.div>
        )}
      </main>

      {/* Sell Sheet Modal */}
      <SellSheet
        medicine={selectedMedicine}
        isOpen={showSellSheet}
        onClose={() => {
          setShowSellSheet(false);
          setSelectedMedicine(null);
        }}
        onSell={handleSell}
      />
    </div>
  );
};

export default Dashboard;