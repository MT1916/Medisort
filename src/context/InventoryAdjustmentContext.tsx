import React, { createContext, useContext, useState, useCallback } from 'react';
import { InventoryAdjustment, AdjustmentType } from '../types';

interface InventoryAdjustmentContextType {
  adjustments: InventoryAdjustment[];
  addAdjustment: (adjustment: Omit<InventoryAdjustment, 'id' | 'timestamp'>) => void;
  getAdjustmentsSince: (date: Date) => InventoryAdjustment[];
  getAdjustmentsByType: (type: AdjustmentType) => InventoryAdjustment[];
  getTodaysSummary: () => {
    newStock: number;
    corrections: number;
    returns: number;
    damages: number;
    expiryRemoved: number;
  };
}

const InventoryAdjustmentContext = createContext<InventoryAdjustmentContextType | undefined>(undefined);

export const InventoryAdjustmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adjustments, setAdjustments] = useState<InventoryAdjustment[]>([]);

  const addAdjustment = useCallback((adjustment: Omit<InventoryAdjustment, 'id' | 'timestamp'>) => {
    const newAdjustment: InventoryAdjustment = {
      ...adjustment,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    setAdjustments(prev => [newAdjustment, ...prev]);
  }, []);

  const getAdjustmentsSince = useCallback((date: Date) => {
    return adjustments.filter(adj => new Date(adj.timestamp) >= date);
  }, [adjustments]);

  const getAdjustmentsByType = useCallback((type: AdjustmentType) => {
    return adjustments.filter(adj => adj.type === type);
  }, [adjustments]);

  const getTodaysSummary = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaysAdjustments = getAdjustmentsSince(today);

    return {
      newStock: todaysAdjustments.filter(a => a.type === AdjustmentType.NEW_STOCK).reduce((sum, a) => sum + a.quantityChanged, 0),
      corrections: todaysAdjustments.filter(a => a.type === AdjustmentType.CORRECTION).length,
      returns: todaysAdjustments.filter(a => a.type === AdjustmentType.RETURN).reduce((sum, a) => sum + a.quantityChanged, 0),
      damages: todaysAdjustments.filter(a => a.type === AdjustmentType.DAMAGE).reduce((sum, a) => sum + Math.abs(a.quantityChanged), 0),
      expiryRemoved: todaysAdjustments.filter(a => a.type === AdjustmentType.EXPIRY).reduce((sum, a) => sum + Math.abs(a.quantityChanged), 0),
    };
  }, [getAdjustmentsSince]);

  return (
    <InventoryAdjustmentContext.Provider
      value={{
        adjustments,
        addAdjustment,
        getAdjustmentsSince,
        getAdjustmentsByType,
        getTodaysSummary,
      }}
    >
      {children}
    </InventoryAdjustmentContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useInventoryAdjustment = () => {
  const context = useContext(InventoryAdjustmentContext);
  if (!context) {
    throw new Error('useInventoryAdjustment must be used within InventoryAdjustmentProvider');
  }
  return context;
};
