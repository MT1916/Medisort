import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMedicineContext } from '../context/MedicineContext';
import { Medicine, MedicineType } from '../types';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

interface MedicineFormProps {
  isEditing?: boolean;
}

const MedicineForm: React.FC<MedicineFormProps> = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { addMedicine, updateMedicine, getMedicineById } = useMedicineContext();

  const inputRefs = useRef<(HTMLInputElement | HTMLSelectElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextField = inputRefs.current[index + 1];
      if (nextField) {
        nextField.focus();
      } else if (index === inputRefs.current.length - 1 && e.key === 'Enter') {
        // Trigger submit if it's the last field and Enter is pressed
        handleSubmit(e);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevField = inputRefs.current[index - 1];
      if (prevField) {
        prevField.focus();
      }
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const initialFormState = {
    name: '',
    type: MedicineType.TABLET,
    company: '',
    expiryDate: '',
    stock: '',
    price: '',
    location: '',
    image: ''
  };

  const [formData, setFormData] = useState<any>(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof Medicine, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      const medicine = getMedicineById(id);
      if (medicine) {
        setFormData(medicine);
      } else {
        navigate('/inventory');
      }
    }
  }, [isEditing, id, getMedicineById, navigate]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof Medicine, string>> = {};

    if (!formData.name.trim()) newErrors.name = 'Medicine name is required';
    if (!formData.company.trim()) newErrors.company = 'Company name is required';
    if (!formData.expiryDate) newErrors.expiryDate = 'Expiry date is required';
    else if (formData.expiryDate < today) newErrors.expiryDate = 'Expiry date must be in the future';

    if (formData.stock === '' || Number(formData.stock) < 0) newErrors.stock = 'Stock cannot be negative';
    if (formData.price === '' || Number(formData.price) <= 0) newErrors.price = 'Price must be greater than zero';

    if (!formData.location.trim()) newErrors.location = 'Storage location is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData((prev: any) => ({
      ...prev,
      [name]: value
    }));

    // Clear error when field is modified
    if (errors[name as keyof Medicine]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    const submissionData = {
      ...formData,
      stock: Number(formData.stock),
      price: Number(formData.price)
    };

    try {
      if (isEditing && id) {
        await updateMedicine({ ...submissionData, id });
        toast.success('Medicine updated successfully');
      } else {
        await addMedicine(submissionData);
        toast.success('Medicine added successfully');
      }
      navigate('/inventory');
    } catch {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-y-4 md:gap-x-6 md:gap-y-6">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Medicine Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            autoFocus
            ref={(el) => (inputRefs.current[0] = el)}
            onKeyDown={(e) => handleKeyDown(e, 0)}
            placeholder="e.g. Paracetamol"
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.name && (
            <motion.p
              className="text-red-500 text-xs mt-1 flex items-center"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.name}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Medicine Type</label>
          <div className="relative">
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              ref={(el) => (inputRefs.current[1] = el)}
              onKeyDown={(e) => handleKeyDown(e, 1)}
              className="w-full px-4 py-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
            >
              {Object.values(MedicineType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Company/Brand</label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            ref={(el) => (inputRefs.current[2] = el)}
            onKeyDown={(e) => handleKeyDown(e, 2)}
            placeholder="Manufacturer name"
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.company ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.company && (
            <motion.p
              className="text-red-500 text-xs mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.company}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Expiry Date</label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            ref={(el) => (inputRefs.current[3] = el)}
            onKeyDown={(e) => handleKeyDown(e, 3)}
            min={today}
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.expiryDate ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.expiryDate && (
            <motion.p
              className="text-red-500 text-xs mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.expiryDate}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Stock Quantity</label>
          <input
            type="number"
            inputMode="numeric"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            ref={(el) => (inputRefs.current[4] = el)}
            onKeyDown={(e) => handleKeyDown(e, 4)}
            min="0"
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.stock ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.stock && (
            <motion.p
              className="text-red-500 text-xs mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.stock}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Price ($)</label>
          <input
            type="number"
            inputMode="decimal"
            name="price"
            value={formData.price}
            onChange={handleChange}
            ref={(el) => (inputRefs.current[5] = el)}
            onKeyDown={(e) => handleKeyDown(e, 5)}
            min="0.01"
            step="0.01"
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.price ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.price && (
            <motion.p
              className="text-red-500 text-xs mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.price}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label className="text-sm font-semibold text-gray-700">Storage Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            ref={(el) => (inputRefs.current[6] = el)}
            onKeyDown={(e) => handleKeyDown(e, 6)}
            placeholder="e.g. Shelf A-12"
            className={`w-full px-4 py-3 md:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.location ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.location && (
            <motion.p
              className="text-red-500 text-xs mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {errors.location}
            </motion.p>
          )}
        </div>

        <div className="flex flex-col-reverse md:flex-row md:justify-end md:col-span-2 gap-3 mt-6">
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="w-full md:w-auto px-8 py-3 md:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 active:bg-gray-300 font-medium transition-colors"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full md:w-auto px-8 py-3 md:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 font-semibold shadow-sm transition-all disabled:bg-blue-400"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Medicine' : 'Add Medicine'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MedicineForm;