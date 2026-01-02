import React, { createContext, useContext, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Sale, SaleItem, Customer, Medicine, MedicineType } from '../types';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

interface SalesContextType {
  createSale: (saleData: {
    customer: Omit<Customer, 'id' | 'created_at'>;
    items: Omit<SaleItem, 'id' | 'sale_id' | 'created_at'>[];
    total_amount: number;
    discount: number;
    gst: number;
    payment_method: 'cash' | 'card' | 'upi';
  }) => Promise<string>;
  getSaleById: (id: string) => Promise<Sale | null>;
  getRecentSales: () => Promise<Sale[]>;
  loading: boolean;
  error: string | null;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export const SalesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapMedicineFromDb = (data: Record<string, any>): Medicine => ({
    id: data.id,
    name: data.name,
    type: data.type as MedicineType,
    company: data.company,
    expiryDate: data.expiry_date,
    stock: data.stock,
    price: data.price,
    location: data.location,
    image: data.image || '',
    userId: data.user_id
  });

  const mapSaleFromDb = (data: Record<string, any>): Sale => ({
    id: data.id,
    total: data.total,
    payment_method: data.payment_method,
    created_at: data.created_at,
    customerName: data.customer_name,
    customerPhone: data.customer_phone,
    userId: data.user_id,
    items: data.items?.map((item: Record<string, any>) => ({
      ...item,
      medicine: item.medicine ? mapMedicineFromDb(item.medicine) : undefined
    }))
  });

  const createSale = async (saleData: {
    customer: Omit<Customer, 'id' | 'created_at'>;
    items: Omit<SaleItem, 'id' | 'sale_id' | 'created_at'>[];
    total_amount: number;
    discount: number;
    gst: number;
    payment_method: 'cash' | 'card' | 'upi';
  }): Promise<string> => {
    setLoading(true);
    setError(null);

    try {
      if (!user?.id) {
        throw new Error("User must be logged in to create a sale");
      }
      const userId = user.id;

      // Create sale record
      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert({
          customer_name: saleData.customer.name,
          customer_phone: saleData.customer.phone,
          total: saleData.total_amount,
          payment_method: saleData.payment_method,
          user_id: userId
        })
        .select()
        .single();

      if (saleError) throw saleError;

      // Create sale items
      const saleItems = saleData.items.map(item => ({
        ...item,
        sale_id: sale.id
      }));

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems);

      if (itemsError) throw itemsError;

      // Update medicine stock
      for (const item of saleData.items) {
        const { error: updateError } = await supabase
          .rpc('update_medicine_stock', {
            medicine_id: item.medicine_id,
            quantity: item.quantity
          });

        if (updateError) throw updateError;
      }


      return sale.id;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getSaleById = async (id: string): Promise<Sale | null> => {
    try {
      if (!user?.id) {
        throw new Error("User must be logged in");
      }

      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .select(`
          *,
          items:sale_items(
            *,
            medicine:medicines(*)
          )
        `)
        .eq('id', id)
        .eq('user_id', user.id)  // Filter by current user
        .single();

      if (saleError) throw saleError;
      return mapSaleFromDb(sale);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    }
  };

  const getRecentSales = async (): Promise<Sale[]> => {
    try {
      if (!user?.id) {
        return [];
      }

      const { data: sales, error } = await supabase
        .from('sales')
        .select(`
          *,
          items:sale_items(
            *,
            medicine:medicines(*)
          )
        `)
        .eq('user_id', user.id)  // Filter by current user
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      return (sales || []).map(mapSaleFromDb);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return [];
    }
  };

  return (
    <SalesContext.Provider value={{
      createSale,
      getSaleById,
      getRecentSales,
      loading,
      error
    }}>
      {children}
    </SalesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSales = () => {
  const context = useContext(SalesContext);
  if (context === undefined) {
    throw new Error('useSales must be used within a SalesProvider');
  }
  return context;
};