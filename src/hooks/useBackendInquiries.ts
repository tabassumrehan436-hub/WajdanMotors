import { useState, useEffect, useCallback } from 'react';

export interface Inquiry {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  car_name: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  created_at?: string;
  updated_at?: string;
}

interface UseBackendInquiriesReturn {
  inquiries: Inquiry[];
  loading: boolean;
  error: string | null;
  updateInquiryStatus: (id: string | number, status: Inquiry['status']) => Promise<{ success: boolean; error?: string }>;
  deleteInquiry: (id: string | number) => Promise<{ success: boolean; error?: string }>;
}

// Use relative URLs so Vite proxy handles them
const API_URL = '';

export function useBackendInquiries(): UseBackendInquiriesReturn {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all inquiries
  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('adminToken');
        
        // Inquiries endpoint not yet implemented in backend
        // TODO: Implement /admin/inquiries endpoint
        setInquiries([]);
        setError(null);
        setLoading(false);
        return;
      } catch (err) {
        console.error('Error fetching inquiries:', err);
        setError(err instanceof Error ? err.message : 'Failed to load inquiries');
        setInquiries([]);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  // Update inquiry status
  const updateInquiryStatus = useCallback(
    async (id: string | number, status: Inquiry['status']) => {
      try {
        const token = localStorage.getItem('adminToken');
        
        const response = await fetch(`${API_URL}/admin/inquiries/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        });

        const responseData = await response.json();

        if (!response.ok) {
          return { success: false, error: responseData.message || 'Failed to update inquiry' };
        }

        // Refresh inquiries list
        const inquiriesResponse = await fetch(`${API_URL}/admin/inquiries`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (inquiriesResponse.ok) {
          const updatedInquiries = await inquiriesResponse.json();
          setInquiries(updatedInquiries || []);
        }

        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update inquiry';
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  // Delete inquiry
  const deleteInquiry = useCallback(
    async (id: string | number) => {
      try {
        const token = localStorage.getItem('adminToken');
        
        const response = await fetch(`${API_URL}/admin/inquiries/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const responseData = await response.json();
          return { success: false, error: responseData.message || 'Failed to delete inquiry' };
        }

        // Refresh inquiries list
        const inquiriesResponse = await fetch(`${API_URL}/admin/inquiries`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (inquiriesResponse.ok) {
          const updatedInquiries = await inquiriesResponse.json();
          setInquiries(updatedInquiries || []);
        }

        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete inquiry';
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  return {
    inquiries,
    loading,
    error,
    updateInquiryStatus,
    deleteInquiry,
  };
}
