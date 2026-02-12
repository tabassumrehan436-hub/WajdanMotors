import pool from '../config/database.js';
import MockCarsModel from './mockData.js';

export const CarsModel = {
  // Get all cars
  async getAllCars() {
    try {
      const query = 'SELECT * FROM cars ORDER BY created_at DESC';
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.getAllCars();
    }
  },

  // Get car by ID
  async getCarById(id) {
    try {
      const query = 'SELECT * FROM cars WHERE id = $1';
      const result = await pool.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.getCarById(id);
    }
  },

  // Search cars by name
  async searchCars(searchTerm) {
    try {
      const query = `
        SELECT * FROM cars 
        WHERE car_name ILIKE $1 OR make ILIKE $1 
        ORDER BY created_at DESC
      `;
      const result = await pool.query(query, [`%${searchTerm}%`]);
      return result.rows;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.searchCars(searchTerm);
    }
  },

  // Filter cars by status
  async filterCarsByStatus(status) {
    try {
      const query = 'SELECT * FROM cars WHERE status = $1 ORDER BY created_at DESC';
      const result = await pool.query(query, [status]);
      return result.rows;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.filterCarsByStatus(status);
    }
  },

  // Create new car
  async createCar(carData) {
    try {
      const {
        car_name,
        make,
        body_type,
        year,
        price,
        mileage,
        status,
        engine,
        transmission,
        fuel_type,
        color,
        seating,
        primary_image,
        additional_images,
        description,
      } = carData;

      const query = `
        INSERT INTO cars (
          car_name, make, body_type, year, price, mileage, status,
          engine, transmission, fuel_type, color, seating,
          primary_image, additional_images, description, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
        RETURNING *
      `;

      const values = [
        car_name,
        make,
        body_type,
        year,
        price,
        mileage,
        status || 'Available',
        engine,
        transmission,
        fuel_type,
        color,
        seating,
        primary_image,
        additional_images ? JSON.stringify(additional_images) : null,
        description,
      ];

      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.createCar(carData);
    }
  },

  // Update car
  async updateCar(id, carData) {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      Object.entries(carData).forEach(([key, value]) => {
        fields.push(`${key} = $${paramCount}`);
        values.push(key === 'additional_images' && value ? JSON.stringify(value) : value);
        paramCount++;
      });

      fields.push(`updated_at = $${paramCount}`);
      values.push(new Date());
      values.push(id);

      const query = `UPDATE cars SET ${fields.join(', ')} WHERE id = $${paramCount + 1} RETURNING *`;
      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.updateCar(id, carData);
    }
  },

  // Delete car
  async deleteCar(id) {
    try {
      const query = 'DELETE FROM cars WHERE id = $1 RETURNING id';
      const result = await pool.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.deleteCar(id);
    }
  },

  // Check if car exists
  async carExists(id) {
    try {
      const query = 'SELECT id FROM cars WHERE id = $1';
      const result = await pool.query(query, [id]);
      return result.rows.length > 0;
    } catch (error) {
      console.log('Database unavailable, using mock data');
      return MockCarsModel.getCarById(id) !== null;
    }
  },
};

export default CarsModel;
