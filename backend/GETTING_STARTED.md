# 🚀 Backend Quick Start

## What's Been Built

A **clean, secure, production-ready backend** for managing cars in the admin panel.

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # PostgreSQL connection pool
│   │   └── env.js           # Environment variables
│   │
│   ├── middleware/          # Express middleware
│   │   ├── auth.js          # JWT authentication
│   │   └── errorHandler.js  # Error handling
│   │
│   ├── controllers/         # Business logic
│   │   ├── authController.js    # Login endpoint
│   │   └── carController.js     # Car CRUD operations
│   │
│   ├── models/              # Database queries
│   │   └── carsModel.js     # Car database operations
│   │
│   ├── routes/              # API routes
│   │   ├── authRoutes.js    # /admin routes
│   │   └── carRoutes.js     # /cars routes
│   │
│   ├── scripts/             # Utility scripts
│   │   └── migrate.js       # Database migration
│   │
│   ├── app.js               # Express app setup
│   └── server.js            # Server entry point
│
├── .env.example             # Environment template
├── .gitignore
├── package.json
├── README.md                # Full documentation
├── SETUP.md                 # Installation guide
└── GETTING_STARTED.md       # This file
```

---

## ⚡ Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Create `.env` File

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Database (change password to your Postgres password)
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=wajdan_motors

# Server
PORT=5000
NODE_ENV=development

# Security (change these in production!)
JWT_SECRET=your-secret-key-min-32-chars-long
ADMIN_PASSWORD=admin123

# Frontend URL
CORS_ORIGIN=http://localhost:5173
```

### 3. Create Database

```bash
createdb wajdan_motors
```

### 4. Run Migration

```bash
npm run migrate
```

### 5. Start Server

```bash
npm run dev
```

✅ **Done! Server is running on http://localhost:5000**

---

## 🔐 Default Credentials

**Username**: admin (fixed)  
**Password**: `admin123` (from `.env` → ADMIN_PASSWORD)

---

## 📡 API Endpoints

### Public Endpoints (No Auth Required)

```
GET    /cars                       List all cars
GET    /cars/:id                   Get car details
GET    /cars/search?q=query        Search cars
GET    /cars/filter?status=status  Filter by status
GET    /health                     Health check
```

### Admin Endpoints (Auth Required)

```
POST   /admin/login                Login and get token
POST   /cars                       Create car
PUT    /cars/:id                   Update car
DELETE /cars/:id                   Delete car
```

---

## 🔑 Getting Admin Token

```bash
curl -X POST http://localhost:5000/admin/login \
  -H "Content-Type: application/json" \
  -d '{"password":"admin123"}'
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "24h"
}
```

Use the token in all admin requests:

```bash
curl -X POST http://localhost:5000/cars \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"car_name":"Civic","make":"Honda",...}'
```

---

## 📊 Database Schema

### cars Table

| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PRIMARY KEY | Auto-generated |
| car_name | VARCHAR(255) | Required |
| make | VARCHAR(255) | Required (Brand) |
| body_type | VARCHAR(100) | e.g., Sedan, SUV |
| year | INTEGER | Required |
| price | NUMERIC(12,2) | Required |
| mileage | VARCHAR(100) | e.g., "5000 km" |
| status | VARCHAR(50) | Available / Sold |
| engine | VARCHAR(255) | e.g., "1.8L" |
| transmission | VARCHAR(100) | Manual / Automatic |
| fuel_type | VARCHAR(100) | Petrol / Diesel |
| color | VARCHAR(100) | Car color |
| seating | VARCHAR(50) | Number of seats |
| primary_image | TEXT | Main image URL |
| additional_images | JSONB | Array of image URLs |
| description | TEXT | Car description |
| created_at | TIMESTAMP | Auto-set |
| updated_at | TIMESTAMP | Auto-updated |

---

## 🧪 Test with Examples

### Create a Car

```bash
curl -X POST http://localhost:5000/cars \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "car_name": "Honda Civic 2023",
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
    "primary_image": "https://example.com/car.jpg",
    "additional_images": ["https://example.com/car2.jpg"],
    "description": "Well-maintained, accident-free"
  }'
```

### Get All Cars

```bash
curl http://localhost:5000/cars
```

### Search for Cars

```bash
curl "http://localhost:5000/cars/search?q=honda"
```

### Get Available Cars

```bash
curl "http://localhost:5000/cars/filter?status=Available"
```

### Update Car

```bash
curl -X PUT http://localhost:5000/cars/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"price": 2400000, "status": "Sold"}'
```

### Delete Car

```bash
curl -X DELETE http://localhost:5000/cars/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔄 Using with Frontend

### Install and Run Both

**Terminal 1 - Backend**:

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend**:

```bash
npm run dev
```

### Frontend Points to Backend

Update your frontend API calls to use:

```
http://localhost:5000
```

See `BACKEND_INTEGRATION.md` for detailed frontend integration instructions.

---

## 🛠️ Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Fix**:
- Start PostgreSQL: `sudo systemctl start postgresql` (Linux)
- Update `.env` with correct credentials

### Migration Error

```
Error: relation "cars" already exists
```

**Fix**: Table already created (fine). Continue with `npm run dev`

### CORS Error in Frontend

```
Access to XMLHttpRequest blocked by CORS policy
```

**Fix**: Update `CORS_ORIGIN` in `.env` to match frontend URL

### Invalid Token

```
Invalid or expired token
```

**Fix**: 
- Login again to get new token
- Token expires in 24 hours
- Make sure header is: `Authorization: Bearer TOKEN`

---

## 📚 Documentation Files

- **README.md** - Complete API documentation
- **SETUP.md** - Detailed setup instructions
- **BACKEND_INTEGRATION.md** - How to integrate with frontend
- **GETTING_STARTED.md** - This file (quick reference)

---

## 🚀 Production Deployment

Before deploying:

1. **Change passwords**
   - `JWT_SECRET`: Use random 32+ character string
   - `ADMIN_PASSWORD`: Use strong password
   - `DB_PASSWORD`: Use strong database password

2. **Update URLs**
   - `CORS_ORIGIN`: Your actual frontend domain
   - `DB_HOST`: Your production database host

3. **Set environment**
   - `NODE_ENV=production`

4. **Use process manager**
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name "wajdan-backend"
   ```

5. **Enable HTTPS/SSL**
   - Use reverse proxy (nginx, Apache)
   - Get SSL certificate (Let's Encrypt)

---

## 📞 Need Help?

Check the logs:

```bash
npm run dev
```

All errors will be displayed in the terminal with clear messages.

---

**🎉 Your backend is ready! Start building!**

Next: See `BACKEND_INTEGRATION.md` to connect your frontend.
