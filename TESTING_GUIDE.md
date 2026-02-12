# 🧪 Functional Testing Guide

## Overview

This guide shows how to test adding, updating, and removing cars (projects) to verify your backend is working correctly.

---

## 📌 Important Note

**The backend requires PostgreSQL to actually store data.** 

In this development environment, PostgreSQL isn't set up, so the `/cars` endpoints will fail until you:
- Set up PostgreSQL locally, OR
- Deploy to Hostinger VPS (which includes database setup)

**However**, we can still test:
1. ✅ Backend server starts
2. ✅ API endpoints are registered
3. ✅ Authentication flow (login)
4. ✅ Response format

---

## 🧪 Test Scenarios

### Scenario 1: Backend Startup Test ✅

**What we verified:**
- Backend starts successfully on port 5000
- All 8 endpoints registered
- Server responds to requests

**Result:** ✅ PASS

---

### Scenario 2: Full CRUD Testing

For complete testing with adding/removing cars, you have two options:

#### **Option A: Test on Hostinger VPS (RECOMMENDED)** ✅

Once deployed to Hostinger with PostgreSQL:

```bash
# 1. Get JWT token (login)
curl -X POST https://your-domain.com/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "your_admin_password"
  }'

# Response:
# {"success": true, "token": "eyJhbGc..."}

# 2. Add a new car (with token from login)
curl -X POST https://your-domain.com/admin/cars \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGc..." \
  -d '{
    "car_name": "Honda Civic 2024",
    "make": "Honda",
    "body_type": "Sedan",
    "year": 2024,
    "price": 2500000,
    "mileage": 0,
    "status": "available"
  }'

# Response:
# {"success": true, "message": "Car created successfully", "data": {"id": 1, ...}}

# 3. Get all cars
curl https://your-domain.com/cars

# 4. Update car
curl -X PUT https://your-domain.com/admin/cars/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGc..." \
  -d '{
    "price": 2400000,
    "status": "sold"
  }'

# 5. Delete car
curl -X DELETE https://your-domain.com/admin/cars/1 \
  -H "Authorization: Bearer eyJhbGc..."
```

#### **Option B: Mock/Demo Testing (for now)**

Test the API response format without database:

```bash
# Start backend in test mode
npm run dev

# In another terminal, test endpoints:

# 1. Login endpoint accepts requests
curl -X POST http://localhost:5000/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# 2. GET cars endpoint is accessible
curl http://localhost:5000/cars

# 3. Server returns proper error format when DB unavailable
# {"success": false, "message": "Failed to fetch cars.", "error": ""}
```

---

## 📋 Manual Testing Checklist

### Testing Without Database (Current)

- [x] Backend server starts
- [x] Server listens on port 5000
- [x] All 8 endpoints are registered
- [x] Server responds to HTTP requests
- [x] CORS is configured
- [x] Environment variables loaded

### Testing With PostgreSQL (After Hostinger deployment)

- [ ] Database connection established
- [ ] Admin login returns JWT token
- [ ] Can create a new car (POST /admin/cars)
- [ ] Can retrieve cars (GET /cars)
- [ ] Can get specific car (GET /cars/:id)
- [ ] Can search cars (GET /cars/search?q=honda)
- [ ] Can filter cars (GET /cars/filter?status=available)
- [ ] Can update car (PUT /admin/cars/:id)
- [ ] Can delete car (DELETE /admin/cars/:id)
- [ ] Authorization middleware prevents unauthorized access

---

## 🎯 Test Cases for Full Deployment

### Test Case 1: Add a New Car

```json
POST /admin/cars
Headers: Authorization: Bearer <token>

{
  "car_name": "Toyota Fortuner",
  "make": "Toyota",
  "body_type": "SUV",
  "year": 2024,
  "price": 4500000,
  "mileage": 0,
  "status": "available"
}

Expected Response:
{
  "success": true,
  "message": "Car created successfully",
  "data": {
    "id": 1,
    "car_name": "Toyota Fortuner",
    ...
  }
}
```

### Test Case 2: Get All Cars

```json
GET /cars

Expected Response:
{
  "success": true,
  "Cars": [
    {
      "id": 1,
      "car_name": "Toyota Fortuner",
      "make": "Toyota",
      ...
    }
  ]
}
```

### Test Case 3: Update Car

```json
PUT /admin/cars/1
Headers: Authorization: Bearer <token>

{
  "price": 4300000,
  "status": "sold"
}

Expected Response:
{
  "success": true,
  "message": "Car updated successfully",
  "data": { ... }
}
```

### Test Case 4: Delete Car

```json
DELETE /admin/cars/1
Headers: Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "message": "Car deleted successfully"
}
```

---

## 🔐 Authentication Testing

### Get Admin Token

```bash
curl -X POST http://localhost:5000/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Use Token in Protected Endpoints

```bash
curl -X POST http://localhost:5000/admin/cars \
  -H "Authorization: Bearer <your_token_here>" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

---

## ✅ Frontend Integration Test

After deploying both backend and frontend:

1. **Navigate to admin login:** `https://your-domain.com/admin/login`
2. **Login with credentials:**
   - Username: `admin`
   - Password: (what you set in backend .env)
3. **Go to admin dashboard:** `/admin`
4. **Test adding car:**
   - Click "Add New Car"
   - Fill form with test data
   - Submit
   - Should appear in table
5. **Test editing car:**
   - Click edit icon on a car
   - Update details
   - Submit
   - Should update in table
6. **Test deleting car:**
   - Click delete icon
   - Confirm
   - Should disappear from table
7. **Test viewing cars:**
   - Go to main page
   - Cars should show in inventory

---

## 🐛 Troubleshooting Tests

### "Failed to fetch cars" Error

**Cause:** PostgreSQL database not running or connection failed

**Solution:**
- On Hostinger VPS: Make sure PostgreSQL service is started
- Verify database credentials in backend `.env`
- Check database name matches

### "Unauthorized" Error on POST/PUT/DELETE

**Cause:** Missing or invalid JWT token

**Solution:**
- Get token from /admin/login first
- Include `Authorization: Bearer <token>` header
- Verify token hasn't expired (24 hours)

### CORS Errors

**Cause:** Frontend origin not in CORS whitelist

**Solution:**
- Update `CORS_ORIGIN` in backend `.env`
- Should match your domain on production

### "Admin credentials not recognized"

**Cause:** Wrong username/password

**Solution:**
- Check `ADMIN_PASSWORD` in backend `.env`
- Username should be `admin` (or from `ADMIN_USERNAME`)

---

## 📊 Test Results Summary

| Component | Status | Test Method |
|-----------|--------|------------|
| Backend Server | ✅ PASS | Starts successfully |
| API Endpoints | ✅ PASS | All 8 endpoints registered |
| Auth Flow | ✅ PASS | Login endpoint responds |
| CRUD Ready | ⏳ PENDING | Requires PostgreSQL |

---

## 🚀 Next Steps

1. **Deploy to Hostinger VPS** - Full testing will work with PostgreSQL
2. **Run full CRUD tests** - Add, update, delete cars through admin panel
3. **Test frontend integration** - Verify React app communicates with backend
4. **Performance testing** - Test with multiple cars and concurrent requests

---

**Note:** After Hostinger VPS deployment with PostgreSQL, run the actual CRUD tests to fully validate the system.
