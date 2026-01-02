import { Medicine, MedicineType } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Mock data for initial development
export const mockMedicines: Medicine[] = [
  {
    id: uuidv4(),
    name: 'Paracetamol',
    type: MedicineType.TABLET,
    company: 'ABC Pharma',
    expiryDate: '2025-12-31',
    stock: 100,
    price: 5.99,
    location: 'Shelf A-1'
  },
  {
    id: uuidv4(),
    name: 'Amoxicillin',
    type: MedicineType.TABLET,
    company: 'XYZ Pharmaceuticals',
    expiryDate: '2024-10-15',
    stock: 50,
    price: 12.50,
    location: 'Shelf A-2'
  },
  {
    id: uuidv4(),
    name: 'Cough Syrup',
    type: MedicineType.SYRUP,
    company: 'Health Solutions',
    expiryDate: '2024-08-20',
    stock: 30,
    price: 8.75,
    location: 'Shelf B-1'
  },
  {
    id: uuidv4(),
    name: 'Vitamin D',
    type: MedicineType.TABLET,
    company: 'Wellness Inc',
    expiryDate: '2026-01-10',
    stock: 200,
    price: 15.99,
    location: 'Shelf C-3'
  },
  {
    id: uuidv4(),
    name: 'Insulin',
    type: MedicineType.INJECTION,
    company: 'Diabetes Care',
    expiryDate: '2024-06-30',
    stock: 25,
    price: 45.00,
    location: 'Refrigerator 1'
  },
  {
    id: uuidv4(),
    name: 'Antiseptic Cream',
    type: MedicineType.OINTMENT,
    company: 'First Aid Co',
    expiryDate: '2025-05-22',
    stock: 40,
    price: 7.25,
    location: 'Shelf D-2'
  },
  {
    id: uuidv4(),
    name: 'Eye Drops',
    type: MedicineType.DROPS,
    company: 'Vision Care',
    expiryDate: '2024-09-15',
    stock: 35,
    price: 11.50,
    location: 'Shelf E-1'
  }
];