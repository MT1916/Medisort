import React from 'react';
import { useMedicineContext } from '../context/MedicineContext';
import { parseISO, isAfter, addMonths } from 'date-fns';

const AnalyticsPage: React.FC = () => {
  const { medicines } = useMedicineContext();
  
  const today = new Date();
  const threeMonthsFromNow = addMonths(today, 3);
  
  // Calculate statistics
  const totalMedicines = medicines.length;
  const totalStock = medicines.reduce((sum, medicine) => sum + medicine.stock, 0);
  const totalValue = medicines.reduce((sum, medicine) => sum + (medicine.price * medicine.stock), 0);
  
  const formattedTotalValue = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(totalValue);
  
  const expiringSoon = medicines.filter(medicine => {
    const expiryDate = parseISO(medicine.expiryDate);
    return !isAfter(expiryDate, threeMonthsFromNow) && isAfter(expiryDate, today);
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>
        <p className="text-gray-600">Detailed insights about your medicine inventory</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Medicines</h3>
          <p className="text-3xl font-bold text-blue-600">{totalMedicines}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Stock</h3>
          <p className="text-3xl font-bold text-green-600">{totalStock}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Inventory Value</h3>
          <p className="text-3xl font-bold text-purple-600">{formattedTotalValue}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Expiring Soon</h3>
          <p className="text-3xl font-bold text-amber-600">{expiringSoon.length}</p>
          <p className="text-sm text-gray-500">({((expiringSoon.length / totalMedicines) * 100).toFixed(1)}% of inventory)</p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
