import React, { useState, useEffect, useRef } from 'react';
import { useMedicineContext } from '../context/MedicineContext';
import { useSales } from '../context/SalesContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { Search, ShoppingBag, Trash2 } from 'lucide-react';
import { Medicine } from '../types';
import { parseISO, isBefore } from 'date-fns';

const SellPage: React.FC = () => {
  const { medicines } = useMedicineContext();
  const { createSale, loading } = useSales();
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, total } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [discountPercent, setDiscountPercent] = useState<string>('');
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const quantityInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const discountInputRef = useRef<HTMLInputElement>(null);

  // Detect if device is mobile
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  // Filter medicines based on search
  const filteredMedicines = medicines.filter(medicine => {
    const query = searchQuery.toLowerCase();
    return (
      medicine.name.toLowerCase().includes(query) ||
      medicine.company.toLowerCase().includes(query)
    );
  }).slice(0, 10);

  // Reset selected index when search query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation for search results
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults || filteredMedicines.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < filteredMedicines.length - 1 ? prev + 1 : prev
        );
        break;

      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : 0);
        break;

      case 'Enter':
        e.preventDefault();
        if (filteredMedicines[selectedIndex]) {
          handleSelectMedicine(filteredMedicines[selectedIndex]);
        }
        break;

      case 'Escape':
        e.preventDefault();
        setShowResults(false);
        setSearchQuery('');
        break;
    }
  };

  // Auto-focus quantity input when item is added
  useEffect(() => {
    if (focusedItemId && quantityInputRefs.current[focusedItemId]) {
      const input = quantityInputRefs.current[focusedItemId];
      if (input) {
        setTimeout(() => {
          input.focus();
          input.select();

          if (isMobile) {
            input.setAttribute('inputmode', 'numeric');
            input.setAttribute('pattern', '[0-9]*');
          }
        }, 100);
      }
    }
  }, [focusedItemId, cart, isMobile]);

  // STEP 1: Select Medicine - Auto-add to cart and focus quantity
  const handleSelectMedicine = (medicine: Medicine) => {
    // Check if expired
    const expiryDate = parseISO(medicine.expiryDate);
    if (isBefore(expiryDate, new Date())) {
      toast.error(`${medicine.name} has expired and cannot be sold`);
      return;
    }

    // Check stock
    if (medicine.stock <= 0) {
      toast.error(`${medicine.name} is out of stock`);
      return;
    }

    // Add to cart
    addToCart(medicine);

    // Close search and clear query
    setSearchQuery('');
    setShowResults(false);
    setSelectedIndex(0);

    // Focus on the quantity input for this item
    setFocusedItemId(medicine.id);

    toast.success(`${medicine.name} added to cart`);
  };

  // STEP 2: Handle quantity change with validation
  const handleQuantityChange = (id: string, value: string) => {
    const quantity = parseInt(value) || 0;
    const item = cart.find(i => i.id === id);

    if (!item) return;

    if (quantity <= 0) {
      return;
    }

    if (quantity > item.stock) {
      toast.error(`Only ${item.stock} units available`);
      updateQuantity(id, item.stock);
      return;
    }

    updateQuantity(id, quantity);
  };

  // Handle Enter key on quantity input
  const handleQuantityKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Move focus to Discount input
      if (discountInputRef.current) {
        discountInputRef.current.focus();
        discountInputRef.current.select();
      }
    }
  };

  // Handle Discount Enter key to complete sale
  const handleDiscountKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCompleteSale();
    }
  };

  // Handle discount change (percentage)
  const handleDiscountChange = (value: string) => {
    if (value === '') {
      setDiscountPercent('');
      return;
    }

    // Allow typing only numbers
    const numValue = parseFloat(value);

    if (isNaN(numValue)) return;

    if (numValue < 0) {
      setDiscountPercent('0');
    } else if (numValue > 100) {
      setDiscountPercent('100');
      toast.error('Discount cannot exceed 100%');
    } else {
      setDiscountPercent(value);
    }
  };

  const discountAmount = total * (parseFloat(discountPercent) || 0) / 100;
  const finalTotal = total - discountAmount;

  // STEP 3: Complete sale
  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    for (const item of cart) {
      if (item.quantity > item.stock) {
        toast.error(`${item.name}: Only ${item.stock} units available`);
        return;
      }
    }

    try {
      const saleItems = cart.map(item => ({
        medicine_id: item.id,
        quantity: item.quantity,
        price: item.price
      }));

      await createSale({
        customer: {
          name: 'Walk-in Customer',
          phone: 'N/A'
        },
        items: saleItems,
        total_amount: finalTotal,
        discount: discountAmount,
        gst: 0,
        payment_method: 'cash'
      });


      // Success message
      toast.success('Sale completed successfully', {
        duration: 2000,
        style: {
          background: '#10B981',
          color: '#fff',
          fontWeight: '500',
          fontSize: '14px'
        }
      });


      clearCart();
      setDiscountPercent('');
      setFocusedItemId(null);

      // Focus back on search
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }

    } catch (error) {
      console.error('Sale error:', error);
      toast.error('Failed to complete sale');
    }
  };

  const handleRemoveItem = (id: string) => {
    removeFromCart(id);
    if (focusedItemId === id) {
      setFocusedItemId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 lg:pb-6">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Sell Medicines</h1>
          <p className="text-gray-600 text-sm mt-1">
            Create new sales and generate invoices
          </p>
        </div>

        {/* STEP 1: Search Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search medicines... (Use ↑↓ arrows, Enter to select)"
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
              autoFocus
            />
          </div>

          {/* Search Results Dropdown */}
          {showResults && searchQuery && filteredMedicines.length > 0 && (
            <div className="mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto">
              {filteredMedicines.map((medicine, index) => {
                const expiryDate = parseISO(medicine.expiryDate);
                const isExpired = isBefore(expiryDate, new Date());
                const isOutOfStock = medicine.stock <= 0;
                const isDisabled = isExpired || isOutOfStock;
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={medicine.id}
                    onClick={() => !isDisabled && handleSelectMedicine(medicine)}
                    disabled={isDisabled}
                    className={`w-full text-left px-4 py-3 border-b border-gray-100 last:border-b-0 transition-colors ${isDisabled
                      ? 'opacity-50 cursor-not-allowed bg-gray-50'
                      : isSelected
                        ? 'bg-blue-100 border-l-4 border-l-blue-600'
                        : 'hover:bg-blue-50'
                      }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{medicine.name}</p>
                        <p className="text-sm text-gray-600">{medicine.company}</p>
                        {isExpired && (
                          <p className="text-xs text-red-600 mt-1">⚠ Expired</p>
                        )}
                        {isOutOfStock && (
                          <p className="text-xs text-red-600 mt-1">⚠ Out of Stock</p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-bold text-blue-600">₹{medicine.price.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">Stock: {medicine.stock}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {showResults && searchQuery && filteredMedicines.length === 0 && (
            <div className="mt-2 bg-white border border-gray-200 rounded-lg p-4 text-center text-gray-500">
              No medicines found
            </div>
          )}
        </div>

        {/* Cart Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Cart</h2>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-lg">Cart is empty</p>
            </div>
          ) : (
            <div className="space-y-3 mb-6">
              {cart.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">₹{item.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      ref={(el) => {
                        quantityInputRefs.current[item.id] = el;
                      }}
                      type="number"
                      inputMode={isMobile ? 'numeric' : 'text'}
                      pattern={isMobile ? '[0-9]*' : undefined}
                      min="1"
                      max={item.stock}
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                      onKeyPress={(e) => handleQuantityKeyPress(e)}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          {cart.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-gray-200">
              <div className="flex justify-between text-gray-700">
                <span className="font-medium">Subtotal:</span>
                <span className="font-semibold">₹{total.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="font-medium text-gray-700">Discount (%)</span>
                  {discountAmount > 0 && (
                    <span className="text-xs text-green-600">-₹{discountAmount.toFixed(2)}</span>
                  )}
                </div>
                <div className="relative w-32">
                  <input
                    ref={discountInputRef}
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(e) => handleDiscountChange(e.target.value)}
                    onKeyPress={handleDiscountKeyPress}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-right font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Total:</span>
                <span className="text-blue-600">₹{finalTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCompleteSale}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold text-lg transition-colors mt-4"
              >
                {loading ? 'Processing...' : 'Complete Sale'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellPage;