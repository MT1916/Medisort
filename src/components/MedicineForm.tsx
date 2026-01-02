import React, { useState, useEffect } from 'react';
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

  const today = new Date().toISOString().split('T')[0];

  const initialFormState: Omit<Medicine, 'id'> = {
    name: '',
    type: MedicineType.TABLET,
    company: '',
    expiryDate: '',
    stock: 0,
    price: 0,
    location: '',
    image: ''
  };

  const [formData, setFormData] = useState<Omit<Medicine, 'id'>>(initialFormState);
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
    if (formData.stock < 0) newErrors.stock = 'Stock cannot be negative';
    if (formData.price <= 0) newErrors.price = 'Price must be greater than zero';

    if (!formData.location.trim()) newErrors.location = 'Storage location is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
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
    try {
      if (isEditing && id) {
        await updateMedicine({ ...formData, id });
        toast.success('Medicine updated successfully');
      } else {
        await addMedicine(formData);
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
    <div className="bg-white shadow-md rounded-lg p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        {isEditing ? 'Edit Medicine' : 'Add New Medicine'}
      </h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-gray-700 mb-2">Medicine Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            autoFocus
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.name && (
            <motion.p
              className="text-red-500 text-sm mt-1 flex items-center"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.name}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Medicine Type</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(MedicineType).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Company/Brand</label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.company ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.company && (
            <motion.p
              className="text-red-500 text-sm mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.company}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Expiry Date</label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            min={today}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.expiryDate ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.expiryDate && (
            <motion.p
              className="text-red-500 text-sm mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.expiryDate}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Stock Quantity</label>
          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.stock ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.stock && (
            <motion.p
              className="text-red-500 text-sm mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.stock}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Price ($)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.price ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.price && (
            <motion.p
              className="text-red-500 text-sm mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.price}
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Storage Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.location ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.location && (
            <motion.p
              className="text-red-500 text-sm mt-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {errors.location}
            </motion.p>
          )}
        </div>

        <div className="col-span-2 flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400"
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