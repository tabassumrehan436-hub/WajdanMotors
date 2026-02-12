import app from './app.js';
import { config } from './config/env.js';
import { initializeAdminPassword } from './controllers/authController.js';

// Initialize admin password
await initializeAdminPassword();

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║   🚗 Wajdan Motors Backend                        ║
║   ✅ Server running on http://localhost:${PORT}         ║
║   Environment: ${config.nodeEnv.toUpperCase().padEnd(30)}║
╚═══════════════════════════════════════════════════╝
  `);
  console.log('Available endpoints:');
  console.log('  POST   /admin/login                 - Admin login');
  console.log('  GET    /cars                        - Get all cars');
  console.log('  GET    /cars/:id                    - Get car details');
  console.log('  GET    /cars/search?q=query         - Search cars');
  console.log('  GET    /cars/filter?status=status   - Filter by status');
  console.log('  POST   /cars                        - Create car (admin)');
  console.log('  PUT    /cars/:id                    - Update car (admin)');
  console.log('  DELETE /cars/:id                    - Delete car (admin)');
  console.log('');
});
