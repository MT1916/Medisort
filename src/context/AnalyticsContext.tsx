import React, { createContext, useContext, useState } from 'react';

import { CartItem } from '../types';

interface Order {
  items: CartItem[];
  total: number;
  discount: number;
  finalTotal: number;
  date: string;
}

interface AnalyticsContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  const addOrder = (order: Order) => {
    setOrders(prevOrders => [...prevOrders, order]);
  };

  return (
    <AnalyticsContext.Provider value={{ orders, addOrder }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAnalyticsContext = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalyticsContext must be used within an AnalyticsProvider');
  }
  return context;
};
