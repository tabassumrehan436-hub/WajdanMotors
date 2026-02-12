# Backend Setup Guide

## Prerequisites

- Node.js v18 or higher
- PostgreSQL 12 or higher
- npm or yarn package manager

## Installation Steps

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# PostgreSQL Connection
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=wajdan_motors

# Server
PORT=5000
NODE_ENV=development

# Security
JWT_SECRET=your-super-secret-key-minimum-32-characters-long
ADMIN_PASSWORD=ChangeThisPassword123!

# Frontend CORS
CORS_ORIGIN=http://localhost:5173
```

### 4. Create PostgreSQL Database

Open PostgreSQL and create the database:

```sql
CREATE DATABASE wajdan_motors;
```

Or from command line:

```bash
createdb wajdan_motors
```

### 5. Run Database Migration

This will create the `cars` table with indexes:

```bash
npm run migrate
```

You should see:

```
✅ Tables created successfully
✅ Database ready. Current cars: 0

╔═══════════════════════════════════════════════════╗
║   ✅ Migration completed successfully!            ║
║                                                   ║
║   Next steps:                                     ║
║   1. Set your environment variables in .env       ║
║   2. Run: npm run dev                             ║
╚═══════════════════════════════════════════════════╝
```

### 6. Start the Development Server

```bash
npm run dev
```

Server will be available at `http://localhost:5000`

---

## Testing the API

### Using cURL

**1. Login and get token:**

```bash
curl -X POST http://localhost:5000/admin/login \
  -H "Content-Type: application/json" \
  -d '{"password":"ChangeThisPassword123!"}'
```

Response:
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "24h"
}
```

**2. Create a car (use token from login):**

```bash
curl -X POST http://localhost:5000/cars \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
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
    "description": "Well-maintained, accident-free"
  }'
```

**3. Get all cars (public endpoint):**

```bash
curl http://localhost:5000/cars
```

**4. Search cars:**

```bash
curl "http://localhost:5000/cars/search?q=honda"
```

**5. Filter by status:**

```bash
curl "http://localhost:5000/cars/filter?status=Available"
```

---

### Using Postman

1. Import endpoints from `README.md`
2. In collection variables, set:
   - `BASE_URL`: `http://localhost:5000`
   - `TOKEN`: (get from login endpoint)

3. Create requests:
   - **POST** `/admin/login` - Get token
   - **POST** `/cars` - Create car (set `Authorization` header with token)
   - **GET** `/cars` - List all cars
   - **GET** `/cars/1` - Get specific car
   - **PUT** `/cars/1` - Update car
   - **DELETE** `/cars/1` - Delete car

---

## Troubleshooting

### PostgreSQL Connection Error

**Error**: `connect ECONNREFUSED 127.0.0.1:5432`

**Solution**: 
- Make sure PostgreSQL is running
- Check connection details in `.env`
- Try: `sudo systemctl start postgresql` (Linux)

### Database Does Not Exist

**Error**: `database "wajdan_motors" does not exist`

**Solution**:
```bash
createdb wajdan_motors
npm run migrate
```

### Migration Fails

**Error**: `Error: relation "cars" already exists`

**Solution**: The table already exists, which is fine. You can proceed.

### CORS Error

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**: Update `CORS_ORIGIN` in `.env` to match your frontend URL.

### Authentication Fails

**Error**: `Invalid or expired token`

**Solution**: 
- Get a new token from `/admin/login`
- Make sure token is in header: `Authorization: Bearer TOKEN`

---

## Next Steps

1. ✅ Backend is ready
2. Update frontend to use the new backend API
3. Update API URLs in frontend from Supabase to `http://localhost:5000`
4. Test all admin features
5. Deploy to production when ready

---

## Production Deployment

### Before Going Live

1. **Security**
   - Change `ADMIN_PASSWORD` to strong password
   - Change `JWT_SECRET` to long random string
   - Use environment-specific `.env`
   - Enable HTTPS

2. **Database**
   - Use managed PostgreSQL (RDS, Heroku, etc.)
   - Set up automated backups
   - Use connection pooling

3. **Server**
   - Use process manager (PM2, systemd)
   - Set up monitoring
   - Configure proper logging
   - Use reverse proxy (nginx)

4. **Performance**
   - Enable caching headers
   - Use CDN for assets
   - Monitor response times
   - Set rate limiting

---

**For more details, see [README.md](./README.md)**
