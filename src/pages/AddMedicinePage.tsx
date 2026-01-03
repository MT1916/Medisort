import React from 'react';
import MedicineForm from '../components/MedicineForm';

const AddMedicinePage: React.FC = () => {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="mb-6 px-1">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Add New Medicine</h1>
        <p className="text-gray-500 text-sm lg:text-base mt-1">Fill in the details to add a new medicine to your inventory.</p>
      </div>

      <div className="bg-white p-5 lg:p-8 rounded-xl shadow-sm border border-gray-100 mb-8">
        <MedicineForm />
      </div>
    </div>
  );
};

export default AddMedicinePage;
