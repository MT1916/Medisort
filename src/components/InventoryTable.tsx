import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMedicineContext } from '../context/MedicineContext';
import { Edit2, Pill } from 'lucide-react';
import { parseISO, differenceInDays } from 'date-fns';

interface InventoryTableProps {
  searchQuery: string;
  selectedCategory: string;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ searchQuery, selectedCategory }) => {
  const navigate = useNavigate();
  const { medicines, loading } = useMedicineContext();

  if (loading) {
    return (
      <div className="p-8 text-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Loading medicines...</p>
      </div>
    );
  }

  // Filter medicines based on search query and category
  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      medicine.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || medicine.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Helper function to determine stock status
  const getStockStatus = (stock: number) => {
    if (stock >= 50) return { label: 'High', color: 'bg-green-100 text-green-800' };
    if (stock >= 20) return { label: 'Medium', color: 'bg-amber-100 text-amber-800' };
    return { label: 'Low', color: 'bg-red-100 text-red-800' };
  };

  // Helper function to get expiry status
  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = parseISO(expiryDate);
    const daysUntilExpiry = differenceInDays(expiry, today);

    if (daysUntilExpiry < 0) return { label: 'Expired', color: 'bg-red-100 text-red-800' };
    if (daysUntilExpiry <= 30) return { label: 'Expiring Soon', color: 'bg-orange-100 text-orange-800' };
    return { label: 'Valid', color: 'bg-green-100 text-green-800' };
  };

  if (filteredMedicines.length === 0) {
    return (
      <div className="p-8 text-center">
        <Pill className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No medicines found</p>
        <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Company</th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Stock</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Expiry</th>
            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {filteredMedicines.map((medicine) => {
            const stockStatus = getStockStatus(medicine.stock);
            const expiryStatus = getExpiryStatus(medicine.expiryDate);

            return (
              <tr key={medicine.id} className="hover:bg-gray-50 transition-colors duration-150">
                {/* Name Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex-shrink-0">
                      <Pill className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{medicine.name}</span>
                  </div>
                </td>

                {/* Type Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-700">{medicine.type}</span>
                </td>

                {/* Company Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm text-gray-700">{medicine.company}</span>
                </td>

                {/* Price Column */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-sm font-semibold text-gray-900">₹{medicine.price.toFixed(2)}</span>
                </td>

                {/* Stock Column */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-sm font-semibold text-gray-900">{medicine.stock}</span>
                </td>

                {/* Status Indicator */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${stockStatus.color}`}>
                    {stockStatus.label}
                  </span>
                </td>

                {/* Expiry Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${expiryStatus.color}`}>
                    {expiryStatus.label}
                  </span>
                </td>

                {/* Edit Action */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <button
                    onClick={() => navigate(`/edit-medicine/${medicine.id}`)}
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-700 transition-colors duration-150"
                    title="Edit medicine"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryTable;
