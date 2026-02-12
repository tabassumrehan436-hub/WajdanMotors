import express from 'express';
import carController from '../controllers/carController.js';
import authenticateAdmin from '../middleware/auth.js';

const router = express.Router();

// Public Routes
router.get('/', carController.getAllCars);
router.get('/search', carController.searchCars);
router.get('/filter', carController.filterCars);
router.get('/:id', carController.getCarById);

// Protected Admin Routes
router.post('/', authenticateAdmin, carController.createCar);
router.put('/:id', authenticateAdmin, carController.updateCar);
router.delete('/:id', authenticateAdmin, carController.deleteCar);

export default router;
