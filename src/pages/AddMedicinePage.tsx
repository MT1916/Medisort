import React from 'react';
import MedicineForm from '../components/MedicineForm';

const AddMedicinePage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-8 max-w-2xl lg:max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl lg:text-4xl font-bold text-gray-800">Add New Medicine</h1>
        <p className="text-gray-600 text-sm lg:text-base">Fill in the details to add a new medicine to your inventory.</p>
      </div>
      
      <div className="bg-white p-6 lg:p-8 rounded-lg shadow-md">
        <MedicineForm />
      </div>
    </div>
  );
};

export default AddMedicinePage;
