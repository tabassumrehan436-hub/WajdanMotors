import pool from '../config/database.js';

const createTablesSQL = `
-- Create cars table
CREATE TABLE IF NOT EXISTS cars (
  id SERIAL PRIMARY KEY,
  car_name VARCHAR(255) NOT NULL,
  make VARCHAR(255) NOT NULL,
  body_type VARCHAR(100),
  year INTEGER NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  mileage VARCHAR(100),
  status VARCHAR(50) DEFAULT 'Available' CHECK (status IN ('Available', 'Sold')),
  engine VARCHAR(255),
  transmission VARCHAR(100),
  fuel_type VARCHAR(100),
  color VARCHAR(100),
  seating VARCHAR(50),
  primary_image TEXT,
  additional_images JSONB,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_make ON cars(make);
CREATE INDEX IF NOT EXISTS idx_cars_year ON cars(year);
CREATE INDEX IF NOT EXISTS idx_cars_created_at ON cars(created_at DESC);
`;

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Starting database migration...');

    // Create tables
    await client.query(createTablesSQL);
    console.log('✅ Tables created successfully');

    // Check if any cars exist
    const result = await client.query('SELECT COUNT(*) as count FROM cars');
    console.log(`✅ Database ready. Current cars: ${result.rows[0].count}`);

    console.log('');
    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║   ✅ Migration completed successfully!            ║');
    console.log('║                                                   ║');
    console.log('║   Next steps:                                     ║');
    console.log('║   1. Set your environment variables in .env       ║');
    console.log('║   2. Run: npm run dev                             ║');
    console.log('╚═══════════════════════════════════════════════════╝');
    console.log('');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
