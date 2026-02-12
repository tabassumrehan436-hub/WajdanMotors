import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';

// In production, store the hashed password in database
// For now, we'll use bcrypt to compare with stored hash
const adminUser = {
  username: 'admin',
  passwordHash: null, // Will be set on first run or via environment
};

// Initialize admin password hash (should be done once at startup)
export const initializeAdminPassword = async () => {
  if (!adminUser.passwordHash) {
    adminUser.passwordHash = await bcrypt.hash(config.adminPassword, 10);
  }
};

export const authController = {
  // Admin login
  async login(req, res) {
    try {
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          success: false,
          message: 'Password is required.',
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, adminUser.passwordHash);

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials.',
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { username: adminUser.username, role: 'admin' },
        config.jwtSecret,
        { expiresIn: '24h' }
      );

      return res.status(200).json({
        success: true,
        message: 'Login successful.',
        token,
        expiresIn: '24h',
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Server error during login.',
        error: error.message,
      });
    }
  },
};

export default authController;
