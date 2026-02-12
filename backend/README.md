# 🚗 Wajdan Motors - Admin Backend

A clean, secure, and production-ready backend for managing cars in the admin panel.

## 📋 Features

- ✅ Simple but secure admin authentication (JWT-based)
- ✅ Password hashing with bcrypt
- ✅ RESTful API for car management
- ✅ Role-based access control (admin only)
- ✅ Input validation and error handling
- ✅ CORS support for frontend integration
- ✅ PostgreSQL database with proper indexing
- ✅ Clean folder structure and architecture

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT + bcryptjs
- **Validation**: Built-in validation
- **Environment**: dotenv

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update with your database credentials:

```bash
cp .env.example .env
```

Then edit `.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=wajdan_motors

# Server
PORT=5000
NODE_ENV=development

# Authentication
JWT_SECRET=change-this-to-a-strong-random-string
ADMIN_PASSWORD=change-this-password

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 3. Create Database

Make sure PostgreSQL is running, then create the database:

```bash
createdb wajdan_motors
```

Or connect to PostgreSQL and run:

```sql
CREATE DATABASE wajdan_motors;
```

### 4. Run Database Migration

```bash
npm run migrate
```

This will create the `cars` table with proper indexes.

### 5. Start the Server

```bash
npm run dev
```

You should see:

```
╔═══════════════════════════════════════════════════╗
║   🚗 Wajdan Motors Backend                        ║
║   ✅ Server running on http://localhost:5000         ║
║   Environment: DEVELOPMENT                        ║
╚═══════════════════════════════════════════════════╝
```

---

## 📚 API Endpoints

### Authentication

**Login**
```http
POST /admin/login
Content-Type: application/json

{
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "24h"
}
```

### Cars Management

#### Public Routes

**Get All Cars**
```http
GET /cars

Response:
{
  "success": true,
  "data": [...],
  "count": 5
}
```

**Get Car by ID**
```http
GET /cars/1

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "car_name": "Civic 2023",
    "make": "Honda",
    ...
  }
}
```

**Search Cars**
```http
GET /cars/search?q=honda

Response:
{
  "success": true,
  "data": [...],
  "count": 2
}
```

**Filter by Status**
```http
GET /cars/filter?status=Available

Response:
{
  "success": true,
  "data": [...],
  "count": 3
}
```

#### Protected Admin Routes

**Create Car** (Requires authentication)
```http
POST /cars
Authorization: Bearer <token>
Content-Type: application/json

{
  "car_name": "Civic 2023",
  "make": "Honda",
  "body_type": "Sedan",
  "year": 2023,
  "price": 2500000,
  "mileage": "5000 km",
  "status": "Available",
  "engine": "1.8L",
  "transmission": "Automatic",
  "fuel_type": "Petrol",
  "color": "Silver",
  "seating": "5",
  "primary_image": "https://...",
  "additional_images": ["https://...", "https://..."],
  "description": "Well-maintained car"
}

Response:
{
  "success": true,
  "message": "Car created successfully.",
  "data": { ... }
}
```

**Update Car** (Requires authentication)
```http
PUT /cars/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 2400000,
  "status": "Sold"
}

Response:
{
  "success": true,
  "message": "Car updated successfully.",
  "data": { ... }
}
```

**Delete Car** (Requires authentication)
```http
DELETE /cars/1
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Car deleted successfully."
}
```

---

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js      # PostgreSQL pool configuration
│   │   └── env.js           # Environment variables
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   └── errorHandler.js  # Error handling middleware
│   ├── controllers/
│   │   ├── authController.js    # Login logic
│   │   └── carController.js     # CRUD operations
│   ├── models/
│   │   └── carsModel.js     # Database queries
│   ├── routes/
│   │   ├── authRoutes.js    # Authentication routes
│   │   └── carRoutes.js     # Car management routes
│   ├── scripts/
│   │   └── migrate.js       # Database migration
│   ├── app.js               # Express app configuration
│   └── server.js            # Server entry point
├── .env.example
├── package.json
└── README.md
```

---

## 🔐 Security Features

1. **Password Hashing**: Admin password is hashed with bcryptjs
2. **JWT Authentication**: Secure token-based authentication
3. **Authorization Middleware**: Protected routes require valid token
4. **Input Validation**: All inputs are validated before processing
5. **CORS Protection**: Configured for frontend origin only
6. **Error Handling**: Sanitized error messages in production

---

## 🗄️ Database Schema

### Cars Table

```sql
CREATE TABLE cars (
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
```

**Indexes**:
- `idx_cars_status` on status (faster filtering)
- `idx_cars_make` on make (faster brand filtering)
- `idx_cars_year` on year (faster year filtering)
- `idx_cars_created_at` on created_at DESC (newer cars first)

---

## 📝 Example Usage

### Login
```bash
curl -X POST http://localhost:5000/admin/login \
  -H "Content-Type: application/json" \
  -d '{"password":"admin123"}'
```

### Create a Car
```bash
curl -X POST http://localhost:5000/cars \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "car_name": "Civic 2023",
    "make": "Honda",
    "body_type": "Sedan",
    "year": 2023,
    "price": 2500000
  }'
```

### Get All Cars
```bash
curl http://localhost:5000/cars
```

---

## 🚨 Environment Variables Explanation

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_USER` | PostgreSQL username | postgres |
| `DB_PASSWORD` | PostgreSQL password | postgres |
| `DB_NAME` | Database name | wajdan_motors |
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |
| `JWT_SECRET` | Secret key for JWT signing | (should be strong!) |
| `ADMIN_PASSWORD` | Admin login password | admin123 |
| `CORS_ORIGIN` | Frontend URL for CORS | http://localhost:5173 |

---

## 🔄 Common Operations

### Check Server Health
```bash
curl http://localhost:5000/health
```

### Search for Cars
```bash
curl "http://localhost:5000/cars/search?q=honda"
```

### Filter by Status
```bash
curl "http://localhost:5000/cars/filter?status=Available"
```

---

## 📦 Production Deployment

Before deploying to production:

1. **Update `.env`**:
   - Change `NODE_ENV` to `production`
   - Use strong `JWT_SECRET` (min 32 characters)
   - Use strong `ADMIN_PASSWORD` (min 12 characters)
   - Update `CORS_ORIGIN` to your actual frontend URL
   - Update database credentials

2. **Database**:
   - Use managed PostgreSQL service (RDS, Supabase, etc.)
   - Run migration script in production environment

3. **Server**:
   - Use process manager (PM2, Supervisor)
   - Enable HTTPS/SSL
   - Set proper resource limits
   - Monitor logs and errors

4. **Example PM2 config**:
```bash
npm install -g pm2
pm2 start src/server.js --name "wajdan-backend"
pm2 save
```

---

## 🐛 Troubleshooting

### Database Connection Failed
- Check PostgreSQL is running
- Verify `.env` credentials
- Ensure database exists

### Migration Fails
```bash
# Try clearing and rerunning
npm run migrate
```

### CORS Errors
- Update `CORS_ORIGIN` in `.env` to match your frontend URL

### Authentication Errors
- Ensure token is in `Authorization` header as `Bearer <token>`
- Check token hasn't expired (24 hours)

---

## 📞 Support

For issues or questions, check the logs:

```bash
# Server logs will show detailed error messages
npm run dev
```

---

**Built with ❤️ for Wajdan Motors**
