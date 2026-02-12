# Frontend Integration Guide

This guide explains how to integrate the new backend with the existing React frontend.

## Overview


**New Setup**: Express.js Backend + PostgreSQL Database

---

## Changes Required

### 1. Update API Configuration

**File**: `src/lib/api.ts` (create this file)

```typescript
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const apiClient = {
  // Auth endpoints
  async login(password: string) {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();
    if (data.success) {
      localStorage.setItem('adminToken', data.token);
    }
    return data;
  },

  // Car endpoints
  async getCars() {
    const response = await fetch(`${API_BASE_URL}/cars`);
    return response.json();
  },

  async getCarById(id: string) {
    const response = await fetch(`${API_BASE_URL}/cars/${id}`);
    return response.json();
  },

  async searchCars(query: string) {
    const response = await fetch(`${API_BASE_URL}/cars/search?q=${query}`);
    return response.json();
  },

  async getAvailableCars() {
    const response = await fetch(`${API_BASE_URL}/cars/filter?status=Available`);
    return response.json();
  },

  async createCar(carData: any) {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_BASE_URL}/cars`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(carData),
    });
    return response.json();
  },

  async updateCar(id: string, carData: any) {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_BASE_URL}/cars/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(carData),
    });
    return response.json();
  },

  async deleteCar(id: string) {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_BASE_URL}/cars/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.json();
  },
};
```

### 2. Update Environment Variables

**File**: `.env.local`

```env
VITE_API_URL=http://localhost:5000
```

### 3. Remove Supabase Dependencies

If you no longer need Supabase, remove these files:

```bash
rm -rf src/hooks/useSupabaseAuth.ts
rm -rf src/hooks/useSupabaseCars.ts
rm -rf src/contexts/AdminAuthContext.tsx  # Replace with new auth
```

### 4. Create New Authentication Hook

**File**: `src/hooks/useAdminAuth.ts`

```typescript
import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';

export const useAdminAuth = () => {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('adminToken')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (password: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.login(password);
      if (result.success) {
        setToken(result.token);
        return result;
      } else {
        setError(result.message);
        throw new Error(result.message);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('adminToken');
    setToken(null);
  }, []);

  return {
    token,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!token,
  };
};
```

### 5. Create Cars Hook

**File**: `src/hooks/useCars.ts`

```typescript
import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';

export const useCars = () => {
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getCars();
      if (result.success) {
        setCars(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch cars';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCar = useCallback(async (carData: any) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.createCar(carData);
      if (result.success) {
        await fetchCars();
        return result;
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create car';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCars]);

  const updateCar = useCallback(
    async (id: string, carData: any) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiClient.updateCar(id, carData);
        if (result.success) {
          await fetchCars();
          return result;
        } else {
          throw new Error(result.message);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update car';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchCars]
  );

  const deleteCar = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiClient.deleteCar(id);
        if (result.success) {
          await fetchCars();
          return result;
        } else {
          throw new Error(result.message);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete car';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchCars]
  );

  return {
    cars,
    loading,
    error,
    fetchCars,
    createCar,
    updateCar,
    deleteCar,
  };
};
```

### 6. Update Admin Pages

**File**: `src/pages/admin/AdminDashboard.tsx`

```typescript
import { useEffect } from 'react';
import { useCars } from '@/hooks/useCars';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminDashboard() {
  const { cars, fetchCars, loading } = useCars();
  const { logout } = useAdminAuth();

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  return (
    <div>
      {/* Your dashboard content */}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### 7. Update CarForm Component

**File**: `src/components/admin/CarForm.tsx`

```typescript
import { useCars } from '@/hooks/useCars';

export default function CarForm() {
  const { createCar, loading } = useCars();

  const handleSubmit = async (formData: any) => {
    try {
      await createCar(formData);
      // Success toast/notification
    } catch (error) {
      // Error toast/notification
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

---

## Migration Checklist

- [ ] Create new `src/lib/api.ts` file
- [ ] Update `.env.local` with backend URL
- [ ] Create `useAdminAuth` hook
- [ ] Create `useCars` hook
- [ ] Update all admin pages to use new hooks
- [ ] Remove Supabase imports and dependencies
- [ ] Test login functionality
- [ ] Test car CRUD operations
- [ ] Test search and filter
- [ ] Verify all API calls work properly

---

## Running Both Frontend and Backend

### Terminal 1: Backend

```bash
cd backend
npm install
npm run migrate  # Only first time
npm run dev
```

Backend will run on `http://localhost:5000`

### Terminal 2: Frontend

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## Testing in Browser

1. Open `http://localhost:5173`
2. Navigate to admin login
3. Enter password: `admin123` (or your ADMIN_PASSWORD)
4. Login should work
5. You should see the admin dashboard

---

## API Response Format

All endpoints return this format:

**Success**:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error**:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Common Issues

### CORS Errors

If you see CORS errors in browser console, update `CORS_ORIGIN` in backend `.env`:

```env
CORS_ORIGIN=http://localhost:5173
```

### Token Not Sending

Make sure token is sent in Authorization header:

```typescript
Authorization: Bearer <token>
```

### Login Fails

- Default password is `admin123`
- Check `.env` for `ADMIN_PASSWORD`
- Make sure backend is running on port 5000

---

**Your new backend is ready to integrate!**

## 🚀 Production Deployment

### For Hostinger VPS Business Plan

If you're deploying to **Hostinger VPS Business Plan**, follow the complete deployment guide:

📖 **See:** [HOSTINGER_VPS_DEPLOYMENT.md](./HOSTINGER_VPS_DEPLOYMENT.md)

**Complete guide includes:**
- ✅ Server setup (Node.js, PostgreSQL, Nginx)
- ✅ Database configuration and creation
- ✅ Backend deployment with PM2 process manager
- ✅ Frontend build and deployment
- ✅ SSL/HTTPS certificate setup (Let's Encrypt)
- ✅ Firewall and security configuration
- ✅ Monitoring, logs, and troubleshooting
- ✅ Backup and update procedures

### Deployment Checklist

Track your deployment progress: [HOSTINGER_VPS_CHECKLIST.md](./HOSTINGER_VPS_CHECKLIST.md)

**Quick summary:**
1. SSH into your VPS
2. Install Node.js, PostgreSQL, Nginx, PM2
3. Setup PostgreSQL database
4. Deploy backend code and configure .env
5. Build and deploy frontend
6. Configure Nginx reverse proxy
7. Setup SSL with Let's Encrypt
8. Configure firewall
9. Test everything
10. Setup monitoring and backups

**Estimated deployment time:** 30-45 minutes

---

**All done! Your application is now production-ready! 🎉**
