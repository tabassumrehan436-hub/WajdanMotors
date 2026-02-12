// Mock data for development when database is not available
// This simulates a real database for testing the frontend

let mockCars = [
  {
    id: 1,
    car_name: 'Toyota Fortuner 2024',
    make: 'Toyota',
    body_type: 'SUV',
    year: 2024,
    price: 4500000,
    mileage: 0,
    status: 'available',
    engine: '2.8L Diesel',
    transmission: 'Automatic',
    fuel_type: 'Diesel',
    color: 'Pearl White',
    seating: 7,
    image: 'https://via.placeholder.com/400x300?text=Toyota+Fortuner',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    car_name: 'Honda Civic 2023',
    make: 'Honda',
    body_type: 'Sedan',
    year: 2023,
    price: 2800000,
    mileage: 15000,
    status: 'available',
    engine: '1.8L Petrol',
    transmission: 'Automatic',
    fuel_type: 'Petrol',
    color: 'Silver',
    seating: 5,
    image: 'https://via.placeholder.com/400x300?text=Honda+Civic',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 3,
    car_name: 'KIA Sportage 2023',
    make: 'KIA',
    body_type: 'SUV',
    year: 2023,
    price: 3500000,
    mileage: 25000,
    status: 'sold',
    engine: '2.0L Petrol',
    transmission: 'Manual',
    fuel_type: 'Petrol',
    color: 'Black',
    seating: 5,
    image: 'https://via.placeholder.com/400x300?text=KIA+Sportage',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const MockCarsModel = {
  // Get all cars
  async getAllCars() {
    return mockCars;
  },

  // Get car by ID
  async getCarById(id) {
    return mockCars.find(car => car.id === parseInt(id)) || null;
  },

  // Search cars by name
  async searchCars(searchTerm) {
    const term = searchTerm.toLowerCase();
    return mockCars.filter(
      car =>
        car.car_name.toLowerCase().includes(term) ||
        car.make.toLowerCase().includes(term)
    );
  },

  // Filter cars by status
  async filterCarsByStatus(status) {
    return mockCars.filter(car => car.status === status);
  },

  // Create new car
  async createCar(carData) {
    const newCar = {
      id: Math.max(...mockCars.map(c => c.id), 0) + 1,
      ...carData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockCars.push(newCar);
    return newCar;
  },

  // Update car
  async updateCar(id, updateData) {
    const carIndex = mockCars.findIndex(car => car.id === parseInt(id));
    if (carIndex === -1) return null;

    mockCars[carIndex] = {
      ...mockCars[carIndex],
      ...updateData,
      id: mockCars[carIndex].id,
      updated_at: new Date().toISOString(),
    };
    return mockCars[carIndex];
  },

  // Delete car
  async deleteCar(id) {
    const index = mockCars.findIndex(car => car.id === parseInt(id));
    if (index === -1) return false;
    mockCars.splice(index, 1);
    return true;
  },
};

export default MockCarsModel;
