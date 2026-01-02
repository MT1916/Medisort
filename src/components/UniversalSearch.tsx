import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Search, Barcode } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { Medicine } from '../types';
import { motion } from 'framer-motion';

interface UniversalSearchProps {
  onSelect: (medicine: Medicine) => void;
  onClose?: () => void;
  autoFocus?: boolean;
  placeholder?: string;
}

export const UniversalSearch: React.FC<UniversalSearchProps> = ({
  onSelect,
  onClose,
  autoFocus = false,
  placeholder = 'Search or scan barcode...'
}) => {
  const { medicines, searchMedicines } = useMedicineContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [barcodeInput, setBarcodeInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const barcodeTimeoutRef = useRef<NodeJS.Timeout>();

  // Detect barcode input (typically very fast, continuous characters)
  useEffect(() => {
    if (barcodeTimeoutRef.current) {
      clearTimeout(barcodeTimeoutRef.current);
    }

    if (barcodeInput.length >= 8) {
      // Assume barcode if >= 8 characters
      const barcodeProduct = medicines.find(
        m => m.id === barcodeInput || m.name.toLowerCase().includes(barcodeInput.toLowerCase())
      );
      
      if (barcodeProduct) {
        onSelect(barcodeProduct);
        setBarcodeInput('');
        setSearchQuery('');
        setShowResults(false);
      }
    }

    barcodeTimeoutRef.current = setTimeout(() => {
      setBarcodeInput('');
    }, 1000);
  }, [barcodeInput, medicines, onSelect]);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setBarcodeInput(query); // Also accumulate for barcode detection
    searchMedicines(query);
    setShowResults(query.length > 0);
    setSelectedIndex(0);
  }, [searchMedicines]);

  const filteredMedicines = medicines.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredMedicines.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredMedicines[selectedIndex]) {
          onSelect(filteredMedicines[selectedIndex]);
          setSearchQuery('');
          setShowResults(false);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setShowResults(false);
        if (onClose) onClose();
        break;
      default:
        break;
    }
  }, [showResults, filteredMedicines, selectedIndex, onSelect, onClose]);

  const handleSelectMedicine = useCallback((medicine: Medicine) => {
    onSelect(medicine);
    setSearchQuery('');
    setShowResults(false);
    setBarcodeInput('');
  }, [onSelect]);

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Barcode className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-300 h-5 w-5 opacity-50" />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={searchQuery}
          onChange={handleSearch}
          onKeyDown={handleKeyDown}
          onFocus={() => searchQuery.length > 0 && setShowResults(true)}
          autoFocus={autoFocus}
          aria-label="Search medicines or scan barcode"
        />
      </div>

      {showResults && filteredMedicines.length > 0 && (
        <motion.div
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border z-50 max-h-80 overflow-y-auto"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
        >
          {filteredMedicines.map((medicine, index) => (
            <button
              key={medicine.id}
              onClick={() => handleSelectMedicine(medicine)}
              className={`w-full px-4 py-3 text-left border-b last:border-b-0 transition-colors ${
                index === selectedIndex ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{medicine.name}</p>
                  <p className="text-sm text-gray-500">{medicine.company} • Stock: {medicine.stock}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-blue-600">₹{medicine.price}</p>
                  <p className="text-xs text-gray-400">{medicine.type}</p>
                </div>
              </div>
            </button>
          ))}
        </motion.div>
      )}

      {showResults && filteredMedicines.length === 0 && searchQuery.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border p-4 text-center text-gray-500 z-50">
          No medicines found for "{searchQuery}"
        </div>
      )}
    </div>
  );
};

export default UniversalSearch;
