import CarsModel from '../models/carsModel.js';

export const carController = {
  // Get all cars (public)
  async getAllCars(req, res) {
    try {
      const cars = await CarsModel.getAllCars();
      return res.status(200).json({
        success: true,
        data: cars,
        count: cars.length,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch cars.',
        error: error.message,
      });
    }
  },

  // Get car by ID (public)
  async getCarById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Car ID is required.',
        });
      }

      const car = await CarsModel.getCarById(id);

      if (!car) {
        return res.status(404).json({
          success: false,
          message: 'Car not found.',
        });
      }

      return res.status(200).json({
        success: true,
        data: car,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch car details.',
        error: error.message,
      });
    }
  },

  // Search cars (public)
  async searchCars(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required.',
        });
      }

      const cars = await CarsModel.searchCars(q);
      return res.status(200).json({
        success: true,
        data: cars,
        count: cars.length,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Search failed.',
        error: error.message,
      });
    }
  },

  // Filter cars by status (public)
  async filterCars(req, res) {
    try {
      const { status } = req.query;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status filter is required.',
        });
      }

      const validStatuses = ['Available', 'Sold'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Status must be one of: ${validStatuses.join(', ')}`,
        });
      }

      const cars = await CarsModel.filterCarsByStatus(status);
      return res.status(200).json({
        success: true,
        data: cars,
        count: cars.length,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Filter failed.',
        error: error.message,
      });
    }
  },

  // Create car (admin only)
  async createCar(req, res) {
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
      } = req.body;

      // Validation
      if (!car_name || !make || !body_type || !year || !price) {
        return res.status(400).json({
          success: false,
          message: 'Required fields: car_name, make, body_type, year, price.',
        });
      }

      if (isNaN(year) || year < 1900 || year > 2100) {
        return res.status(400).json({
          success: false,
          message: 'Year must be a valid number between 1900 and 2100.',
        });
      }

      if (isNaN(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a valid positive number.',
        });
      }

      const newCar = await CarsModel.createCar({
        car_name,
        make,
        body_type,
        year: parseInt(year),
        price: parseFloat(price),
        mileage,
        status: status || 'Available',
        engine,
        transmission,
        fuel_type,
        color,
        seating,
        primary_image,
        additional_images,
        description,
      });

      return res.status(201).json({
        success: true,
        message: 'Car created successfully.',
        data: newCar,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create car.',
        error: error.message,
      });
    }
  },

  // Update car (admin only)
  async updateCar(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Car ID is required.',
        });
      }

      // Check if car exists
      const carExists = await CarsModel.carExists(id);
      if (!carExists) {
        return res.status(404).json({
          success: false,
          message: 'Car not found.',
        });
      }

      // Validate numeric fields if provided
      if (updateData.year && (isNaN(updateData.year) || updateData.year < 1900 || updateData.year > 2100)) {
        return res.status(400).json({
          success: false,
          message: 'Year must be a valid number between 1900 and 2100.',
        });
      }

      if (updateData.price && (isNaN(updateData.price) || updateData.price < 0)) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a valid positive number.',
        });
      }

      // Validate status if provided
      if (updateData.status && !['Available', 'Sold'].includes(updateData.status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either Available or Sold.',
        });
      }

      const updatedCar = await CarsModel.updateCar(id, updateData);

      return res.status(200).json({
        success: true,
        message: 'Car updated successfully.',
        data: updatedCar,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update car.',
        error: error.message,
      });
    }
  },

  // Delete car (admin only)
  async deleteCar(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Car ID is required.',
        });
      }

      // Check if car exists
      const carExists = await CarsModel.carExists(id);
      if (!carExists) {
        return res.status(404).json({
          success: false,
          message: 'Car not found.',
        });
      }

      await CarsModel.deleteCar(id);

      return res.status(200).json({
        success: true,
        message: 'Car deleted successfully.',
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete car.',
        error: error.message,
      });
    }
  },
};

export default carController;
