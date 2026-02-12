import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

// Use relative API URLs so Vite proxy handles them correctly
const API_BASE_URL = '';

export interface AdminUser {
  id?: string;
  email?: string;
  full_name?: string | null;
  role: 'admin' | 'user';
  avatar_url?: string | null;
  phone_number?: string | null;
  created_at?: string;
}

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  adminLogin: (password: string) => Promise<{ success: boolean; error?: string }>;
  adminLogout: () => Promise<void>;
  clearError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if token exists in localStorage
        const token = localStorage.getItem('adminToken');
        
        if (token) {
          // Token exists, user was previously logged in
          const mockUser: AdminUser = {
            id: 'admin',
            email: 'admin@wajdanmotors.com',
            full_name: 'Admin User',
            role: 'admin',
            avatar_url: null,
            phone_number: null,
            created_at: new Date().toISOString(),
          };
          setAdminUser(mockUser);
        }

        setLoading(false);
      } catch (err) {
        console.error('Init auth error:', err);
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Admin login
  const adminLogin = useCallback(
    async (email: string, password: string) => {
      setError(null);
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/admin/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username: email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          const errorMsg = data.message || 'Login failed';
          setError(errorMsg);
          setLoading(false);
          return { success: false, error: errorMsg };
        }

        // Store token
        if (data.token) {
          localStorage.setItem('adminToken', data.token);

          // Decode token payload to get user info
          try {
            const payload = JSON.parse(atob(data.token.split('.')[1]));
            const user: AdminUser = {
              id: payload.id,
              email: payload.username,
              full_name: 'Admin User',
              role: 'admin',
              avatar_url: null,
              phone_number: null,
              created_at: new Date().toISOString(),
            };
            setAdminUser(user);
          } catch (decodeErr) {
            console.error('Failed to decode token:', decodeErr);
            setAdminUser({
              id: 'admin',
              email: email,
              full_name: 'Admin User',
              role: 'admin',
              avatar_url: null,
              phone_number: null,
              created_at: new Date().toISOString(),
            });
          }
        }

        setLoading(false);
        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Login error. Make sure backend is running.';
        setError(errorMsg);
        setLoading(false);
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  // Admin logout
  const adminLogout = useCallback(async () => {
    try {
      localStorage.removeItem('adminToken');
      setAdminUser(null);
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: AdminAuthContextType = {
    adminUser,
    loading,
    error,
    isAdmin: adminUser?.role === 'admin',
    isAuthenticated: !!adminUser && !!localStorage.getItem('adminToken'),
    adminLogin,
    adminLogout,
    clearError,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
}