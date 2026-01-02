import React from 'react';
import MedicineForm from '../components/MedicineForm';

const EditMedicinePage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-8 max-w-2xl lg:max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl lg:text-4xl font-bold text-gray-800">Edit Medicine</h1>
        <p className="text-gray-600 text-sm lg:text-base">Update medicine information</p>
      </div>
      <div className="bg-white p-6 lg:p-8 rounded-lg shadow-md">
        <MedicineForm isEditing={true} />
      </div>
    </div>
  );
};

export default EditMedicinePage;