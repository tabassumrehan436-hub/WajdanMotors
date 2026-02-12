import { useState, useEffect, useCallback } from 'react';

export interface Car {
  id: string | number;
  name: string;
  car_name: string;
  make: string;
  body_type: string;
  year: number;
  price: number;
  mileage: number;
  image: string;
  status: 'available' | 'sold';
  created_at?: string;
  updated_at?: string;
}

interface UseBackendCarsReturn {
  cars: Car[];
  loading: boolean;
  error: string | null;
  addCar: (data: Omit<Car, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>;
  updateCar: (id: string | number, data: Partial<Omit<Car, 'id' | 'created_at' | 'updated_at'>>) => Promise<{ success: boolean; error?: string }>;
  deleteCar: (id: string | number) => Promise<{ success: boolean; error?: string }>;
}

// Use relative URLs so Vite proxy handles them
const API_URL = '';

export function useBackendCars(): UseBackendCarsReturn {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all cars
  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/cars`);

        if (!response.ok) {
          throw new Error('Failed to fetch cars');
        }

        const data = await response.json();
        const formattedCars = data.map((car: any) => ({
          ...car,
          name: car.car_name, // Ensure 'name' property exists
        }));
        setCars(formattedCars);
        setError(null);
      } catch (err) {
        console.error('Error fetching cars:', err);
        setError(err instanceof Error ? err.message : 'Failed to load cars');
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  // Add car
  const addCar = useCallback(
    async (data: Omit<Car, 'id' | 'created_at' | 'updated_at'>) => {
      try {
        const token = localStorage.getItem('adminToken');
        
        const response = await fetch(`${API_URL}/cars`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });

        const responseData = await response.json();

        if (!response.ok) {
          return { success: false, error: responseData.message || 'Failed to add car' };
        }

        // Refresh cars list
        const carsResponse = await fetch(`${API_URL}/cars`);
        if (carsResponse.ok) {
          const updatedCars = await carsResponse.json();
          const formattedCars = updatedCars.map((car: any) => ({
            ...car,
            name: car.car_name,
          }));
          setCars(formattedCars);
        }

        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to add car';
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  // Update car
  const updateCar = useCallback(
    async (id: string | number, data: Partial<Omit<Car, 'id' | 'created_at' | 'updated_at'>>) => {
      try {
        const token = localStorage.getItem('adminToken');
        
        const response = await fetch(`${API_URL}/cars/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });

        const responseData = await response.json();

        if (!response.ok) {
          return { success: false, error: responseData.message || 'Failed to update car' };
        }

        // Refresh cars list
        const carsResponse = await fetch(`${API_URL}/cars`);
        if (carsResponse.ok) {
          const updatedCars = await carsResponse.json();
          const formattedCars = updatedCars.map((car: any) => ({
            ...car,
            name: car.car_name,
          }));
          setCars(formattedCars);
        }

        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update car';
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  // Delete car
  const deleteCar = useCallback(
    async (id: string | number) => {
      try {
        const token = localStorage.getItem('adminToken');
        
        const response = await fetch(`${API_URL}/cars/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const responseData = await response.json();
          return { success: false, error: responseData.message || 'Failed to delete car' };
        }

        // Refresh cars list
        const carsResponse = await fetch(`${API_URL}/cars`);
        if (carsResponse.ok) {
          const updatedCars = await carsResponse.json();
          const formattedCars = updatedCars.map((car: any) => ({
            ...car,
            name: car.car_name,
          }));
          setCars(formattedCars);
        }

        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete car';
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  return {
    cars,
    loading,
    error,
    addCar,
    updateCar,
    deleteCar,
  };
}
