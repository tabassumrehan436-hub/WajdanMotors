import { useState, useEffect, useCallback } from 'react';

export interface Order {
  id: string;
  customer_name?: string;
  customer_email?: string;
  car_id?: string | number;
  car_name?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  total_amount?: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderWithDetails extends Order {
  car?: any;
}

interface UseBackendOrdersReturn {
  getAllOrders: (status?: string) => Promise<OrderWithDetails[]>;
  updateOrderStatus: (id: string, status: Order['status']) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

// Use relative URLs so Vite proxy handles them
const API_URL = '';

function useBackendOrders(): UseBackendOrdersReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllOrders = useCallback(
    async (status?: string) => {
      setLoading(true);
      setError(null);
      try {
        // Orders endpoint not yet implemented in backend
        // TODO: Implement /admin/orders endpoint
        return [];
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch orders';
        setError(errorMsg);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );
          throw new Error('Failed to fetch orders');
        }

        const data = await response.json();
        return data || [];
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load orders';
        setError(errorMsg);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateOrderStatus = useCallback(
    async (id: string, status: Order['status']) => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('adminToken');

        const response = await fetch(`${API_URL}/admin/orders/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        });

        if (!response.ok) {
          throw new Error('Failed to update order');
        }

        return true;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update order';
        setError(errorMsg);
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteOrder = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('adminToken');

        const response = await fetch(`${API_URL}/admin/orders/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to delete order');
        }

        return true;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete order';
        setError(errorMsg);
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    getAllOrders,
    updateOrderStatus,
    deleteOrder,
    loading,
    error,
  };
}

export default useBackendOrders;
