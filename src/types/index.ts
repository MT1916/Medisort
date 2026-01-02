export interface Medicine {
  id: string;
  name: string;
  type: MedicineType;
  company: string;
  expiryDate: string;
  stock: number;
  price: number;
  location: string;
  image: string;
  userId?: string;
}

export enum MedicineType {
  TABLET = 'Tablet',
  SYRUP = 'Syrup',
  INJECTION = 'Injection',
  OINTMENT = 'Ointment',
  DROPS = 'Drops',
  OTHER = 'Other'
}

export enum AdjustmentType {
  NEW_STOCK = 'new_stock',
  CORRECTION = 'correction',
  RETURN = 'return',
  DAMAGE = 'damage',
  EXPIRY = 'expiry'
}

export interface InventoryAdjustment {
  id: string;
  medicineId: string;
  type: AdjustmentType;
  quantityChanged: number;
  reason: string;
  timestamp: Date;
  performedBy?: string;
}

export interface SortOption {
  label: string;
  value: keyof Medicine;
}

export interface CartItem extends Medicine {
  quantity: number;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone: string;
  created_at: string;
}

export interface Sale {
  id: string;
  total: number;
  payment_method: 'cash' | 'card' | 'upi';
  created_at: string;
  customerName?: string;
  customerPhone?: string;
  userId?: string;
  items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  sale_id: string;
  medicine_id: string;
  quantity: number;
  price: number;
  created_at: string;
  medicine?: Medicine;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
}