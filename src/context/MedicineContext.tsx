import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { Medicine, MedicineType } from '../types';
import { supabase } from '../lib/supabaseClient';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

interface MedicineContextType {
  medicines: Medicine[];
  addMedicine: (medicine: Omit<Medicine, 'id'>) => Promise<void>;
  updateMedicine: (medicine: Medicine) => Promise<void>;
  updateMedicineStock: (id: string, newStock: number) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  getMedicineById: (id: string) => Medicine | undefined;
  sortMedicines: (key: keyof Medicine) => void;
  filterMedicinesByType: (type: MedicineType | 'All') => void;
  searchMedicines: (query: string) => void;
  filteredMedicines: Medicine[];
  refreshData: () => Promise<void>;
  loading: boolean;
}

const MedicineContext = createContext<MedicineContextType | undefined>(undefined);

// Helper functions moved outside to avoid dependency issues
const mapFromDb = (data: Record<string, any>): Medicine => ({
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

const mapToDb = (medicine: Partial<Medicine>) => {
  const { expiryDate, userId, ...rest } = medicine;
  return {
    ...rest,
    expiry_date: expiryDate,
    user_id: userId
  };
};

export const MedicineProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);

      // Only fetch medicines if user is logged in
      if (!user?.id) {
        setMedicines([]);
        setFilteredMedicines([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('medicines')
        .select('*')
        .eq('user_id', user.id)  // Filter by current user
        .order('name');

      if (error) throw error;

      const mappedMedicines = (data || []).map(mapFromDb);
      setMedicines(mappedMedicines);
      setFilteredMedicines(mappedMedicines);
    } catch (error) {
      console.error('Error fetching medicines:', error);
      toast.error('Failed to load medicines');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    // Clear data when user changes or logs out
    if (!user?.id) {
      setMedicines([]);
      setFilteredMedicines([]);
      setLoading(false);
      return;
    }

    fetchMedicines();

    // Realtime subscription - filter by user_id
    const channel = supabase
      .channel('medicines_db_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'medicines',
          filter: `user_id=eq.${user.id}`  // Only listen to current user's data
        },
        (payload) => {
          // console.log('Realtime change received:', payload);
          if (payload.eventType === 'INSERT') {
            const newMed = mapFromDb(payload.new);
            setMedicines(prev => [...prev, newMed]);
            setFilteredMedicines(prev => [...prev, newMed]);
          } else if (payload.eventType === 'UPDATE') {
            const updatedMed = mapFromDb(payload.new);
            setMedicines(prev => prev.map(med => med.id === updatedMed.id ? updatedMed : med));
            setFilteredMedicines(prev => prev.map(med => med.id === updatedMed.id ? updatedMed : med));
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setMedicines(prev => prev.filter(med => med.id !== deletedId));
            setFilteredMedicines(prev => prev.filter(med => med.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMedicines, user?.id]);

  // addMedicine, updateMedicine, etc. can remain as optimistic Updaters or leverage realtime only.
  // For better UX, keeping optimistic updates + realtime sync is best (preventing double key issues might be needed if not careful, but React state updates batching usually handles it).
  // Current implementation updates state manually. Realtime will just confirm it or update it if another user changed it.

  const addMedicine = useCallback(async (medicine: Omit<Medicine, 'id'>) => {
    try {
      if (!user?.id) {
        throw new Error("User must be logged in to add medicine");
      }
      const userId = user.id;

      const dbData = {
        ...mapToDb(medicine),
        user_id: userId
      };

      const { data, error } = await supabase
        .from('medicines')
        .insert(dbData)
        .select()
        .single();

      if (error) throw error;

      const newMedicine = mapFromDb(data);
      setMedicines(prev => {
        const updated = [...prev, newMedicine];
        setFilteredMedicines(updated); // This resets filters, which is acceptable behavior on add
        return updated;
      });
      toast.success('Medicine added successfully');
    } catch (error) {
      console.error('Error adding medicine:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to add medicine');
      throw error;
    }
  }, [user]);

  const updateMedicine = useCallback(async (updatedMedicine: Medicine) => {
    try {
      const dbData = mapToDb(updatedMedicine);
      const { error } = await supabase
        .from('medicines')
        .update(dbData)
        .eq('id', updatedMedicine.id);

      if (error) throw error;

      setMedicines(prev => {
        const updated = prev.map(medicine =>
          medicine.id === updatedMedicine.id ? updatedMedicine : medicine
        );
        setFilteredMedicines(updated); // Resets filters/search state with updated data
        return updated;
      });
      toast.success('Medicine updated successfully');
    } catch (error) {

      console.error('Error updating medicine:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update medicine');
      throw error;
    }
  }, []);

  const updateMedicineStock = useCallback(async (id: string, newStock: number) => {
    try {
      const { error } = await supabase
        .from('medicines')
        .update({ stock: Math.max(0, newStock) })
        .eq('id', id);

      if (error) throw error;

      setMedicines(prev => {
        const updated = prev.map(medicine =>
          medicine.id === id ? { ...medicine, stock: Math.max(0, newStock) } : medicine
        );
        setFilteredMedicines(updated);
        return updated;
      });
    } catch (error) {

      console.error('Error updating stock:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update stock');
    }
  }, []);

  const deleteMedicine = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('medicines')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMedicines(prev => {
        const updated = prev.filter(medicine => medicine.id !== id);
        setFilteredMedicines(updated);
        return updated;
      });
      toast.success('Medicine deleted successfully');
    } catch (error) {

      console.error('Error deleting medicine:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete medicine');
    }
  }, []);

  const getMedicineById = useCallback((id: string) => {
    return medicines.find(medicine => medicine.id === id);
  }, [medicines]);

  const sortMedicines = useCallback((key: keyof Medicine) => {
    setFilteredMedicines(prev => {
      const sorted = [...prev].sort((a, b) => {
        if (typeof a[key] === 'string' && typeof b[key] === 'string') {
          return (a[key] as string).localeCompare(b[key] as string);
        }
        return (a[key] as number) - (b[key] as number);
      });
      return sorted;
    });
  }, []);

  const filterMedicinesByType = useCallback((type: MedicineType | 'All') => {
    if (type === 'All') {
      setFilteredMedicines(medicines);
    } else {
      const filtered = medicines.filter(medicine => medicine.type === type);
      setFilteredMedicines(filtered);
    }
  }, [medicines]);

  const searchMedicines = useCallback((query: string) => {
    if (!query) {
      setFilteredMedicines(medicines);
      return;
    }

    const lowerCaseQuery = query.toLowerCase();
    const filtered = medicines.filter(medicine =>
      medicine.name.toLowerCase().includes(lowerCaseQuery) ||
      medicine.company.toLowerCase().includes(lowerCaseQuery)
    );
    setFilteredMedicines(filtered);
  }, [medicines]);

  const refreshData = useCallback(async () => {
    await fetchMedicines();
  }, [fetchMedicines]);

  const value = useMemo(() => ({
    medicines,
    addMedicine,
    updateMedicine,
    updateMedicineStock,
    deleteMedicine,
    getMedicineById,
    sortMedicines,
    filterMedicinesByType,
    searchMedicines,
    filteredMedicines,
    refreshData,
    loading
  }), [
    medicines,
    addMedicine,
    updateMedicine,
    updateMedicineStock,
    deleteMedicine,
    getMedicineById,
    sortMedicines,
    filterMedicinesByType,
    searchMedicines,
    filteredMedicines,
    refreshData,
    loading
  ]);

  return (
    <MedicineContext.Provider value={value}>
      {children}
    </MedicineContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useMedicineContext = () => {
  const context = useContext(MedicineContext);
  if (context === undefined) {
    throw new Error('useMedicineContext must be used within a MedicineProvider');
  }
  return context;
};