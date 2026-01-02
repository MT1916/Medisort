import React from 'react';
import { useMedicineContext } from '../context/MedicineContext';
import { useNavigate } from 'react-router-dom';
import { Pill } from 'lucide-react';
import { parseISO, differenceInDays } from 'date-fns';

interface MedicineListProps {
  searchQuery: string;
  selectedCategory: string;
}

const MedicineList: React.FC<MedicineListProps> = ({ searchQuery, selectedCategory }) => {
  const { medicines, loading } = useMedicineContext();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="p-8 text-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Loading medicines...</p>
      </div>
    );
  }

  const filteredMedicines = medicines.filter((med) =>
    (selectedCategory === 'All' || med.type === selectedCategory) &&
    (med.name.toLowerCase().includes(searchQuery.toLowerCase()) || med.company.toLowerCase().includes(searchQuery.toLowerCase()))
  );



  return (
    <div className="w-full">
      <ul className="divide-y divide-gray-200">
        {filteredMedicines.map((medicine) => {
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
            <li key={medicine.id} className="px-4 py-3">
              <button
                onClick={() => navigate(`/edit-medicine/${medicine.id}`)}
                className="w-full bg-white text-left hover:bg-gray-50 transition-colors rounded-lg p-0"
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
              </button>
            </li>
          );
        })}
      </ul>

      {/* Empty State */}
      {filteredMedicines.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-gray-600 text-lg font-medium mb-2">No medicines found</p>
          <p className="text-gray-500 text-sm">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Bottom padding for scroll clearance */}
      <div className="h-6" />
    </div>
  );
};

export default MedicineList;
