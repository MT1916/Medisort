import React, { useState } from 'react';
import MedicineList from '../components/MedicineList';
import InventoryTable from '../components/InventoryTable';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { MedicineType } from '../types';

const InventoryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  return (
    <div className="w-full bg-gray-50 flex flex-col min-h-screen">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl lg:max-w-full mx-auto px-4 py-6 lg:py-8 space-y-6">

          {/* Header Card with Add Medicine Button */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="space-y-4">
              {/* Title and Description */}
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                  📦 Medicine Inventory
                </h1>
                <p className="text-gray-600 text-sm">
                  Track, manage and organize your medicine stock efficiently.
                </p>
              </div>

              {/* Add Medicine Button - Full Width on mobile, auto on desktop */}
              <Link
                to="/add-medicine"
                className="flex items-center justify-center gap-2 w-full lg:w-auto bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 px-6 rounded-lg shadow-sm transition-colors duration-150"
                title="Add a new medicine to inventory"
              >
                <Plus className="w-5 h-5" strokeWidth={2.5} />
                <span>Add Medicine</span>
              </Link>
            </div>
          </div>

          {/* Search & Filter (full-width, above list) */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 lg:space-y-0 lg:flex lg:gap-3 lg:items-end">
            <div className="w-full lg:flex-1">
              <input
                type="text"
                placeholder="Search by name or company..."
                className="w-full pl-3 pr-3 py-2 border border-gray-200 rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full lg:w-64">
              <select
                className="w-full pl-3 pr-3 py-2 border border-gray-200 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {Object.values(MedicineType).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile: Card-based Medicine List */}
          <div className="lg:hidden bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="p-0">
              <MedicineList searchQuery={searchQuery} selectedCategory={selectedCategory} />
            </div>
          </div>

          {/* Desktop: Table view */}
          <div className="hidden lg:block bg-white border border-gray-200 rounded-lg overflow-hidden">
            <InventoryTable searchQuery={searchQuery} selectedCategory={selectedCategory} />
          </div>

          {/* Bottom spacing for scrolling over nav bar */}
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
