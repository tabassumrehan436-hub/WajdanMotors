# Hostinger VPS Business Plan - Complete Deployment Guide

## 📋 Prerequisites

- ✅ Hostinger VPS Business Plan (Node.js supported)
- ✅ SSH access to your VPS
- ✅ Domain name (optional but recommended)
- ✅ Git installed on VPS

---

## **STEP 1: Connect to Your VPS via SSH**

```bash
ssh root@your_vps_ip_address
# Or use your username if not root
ssh username@your_vps_ip_address
```

---

## **STEP 2: Update Server & Install Requirements**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx (web server)
sudo apt install -y nginx

# Install PM2 (process manager for Node.js)
sudo npm install -g pm2

# Verify installations
node --version
npm --version
psql --version
```

---

## **STEP 3: Setup PostgreSQL Database**

```bash
# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Login to PostgreSQL
sudo -u postgres psql

# Inside psql, create database and user:
```

**Run these commands in psql:**

```sql
CREATE DATABASE wajdan_motors;

CREATE USER wajdan_admin WITH PASSWORD 'YourSecurePassword123!';

ALTER ROLE wajdan_admin SET client_encoding TO 'utf8';
ALTER ROLE wajdan_admin SET default_transaction_isolation TO 'read committed';
ALTER ROLE wajdan_admin SET default_transaction_deferrable TO on;
ALTER ROLE wajdan_admin SET timezone TO 'UTC';

GRANT ALL PRIVILEGES ON DATABASE wajdan_motors TO wajdan_admin;

\connect wajdan_motors

GRANT ALL PRIVILEGES ON SCHEMA public TO wajdan_admin;

-- Create tables (from your backend migration)
CREATE TABLE cars (
  id SERIAL PRIMARY KEY,
  car_name VARCHAR(255) NOT NULL,
  make VARCHAR(100) NOT NULL,
  body_type VARCHAR(50),
  year INTEGER,
  price DECIMAL(10, 2),
  mileage INTEGER,
  status VARCHAR(20) DEFAULT 'available',
  image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO wajdan_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO wajdan_admin;

-- Exit psql
\q
```

**Test connection:**
```bash
psql -U wajdan_admin -d wajdan_motors -h localhost
# Should connect successfully
\q
```

---

## **STEP 4: Deploy Backend Code**

### Option A: Clone from GitHub (Recommended)

```bash
# Create app directory
sudo mkdir -p /var/www/wajdan-motors
sudo chown $USER:$USER /var/www/wajdan-motors
cd /var/www/wajdan-motors

# Clone repository
git clone https://github.com/your-username/website-health-check-3b6641fb.git
cd website-health-check-3b6641fb/backend
```

### Option B: Manual Upload via FTP/SFTP

```bash
# Create directory
sudo mkdir -p /var/www/wajdan-motors/backend
sudo chown $USER:$USER /var/www/wajdan-motors/backend

# Upload backend files via FTP to /var/www/wajdan-motors/backend
# You can use FileZilla or Hostinger's file manager
```

---

## **STEP 5: Configure Backend Environment**

```bash
cd /var/www/wajdan-motors/backend

# Create .env file
nano .env
```

**Add this content to .env:**

```env
# Server Config
NODE_ENV=production
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wajdan_motors
DB_USER=wajdan_admin
DB_PASSWORD=YourSecurePassword123!

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=YourSecureAdminPassword!

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long_1234567890

# CORS
CORS_ORIGIN=https://yourdomain.com

# Port for frontend connection
API_PORT=5000
```

**Save and exit:** `Ctrl + O`, `Enter`, `Ctrl + X`

---

## **STEP 6: Install Backend Dependencies & Start**

```bash
cd /var/www/wajdan-motors/backend

# Install dependencies
npm install

# Run database migrations
npm run migrate

# Start with PM2
pm2 start src/server.js --name "wajdan-backend"

# Save PM2 config (auto-restart on reboot)
pm2 startup
pm2 save

# Check if running
pm2 status
```

**Test backend is running:**
```bash
curl http://localhost:5000/cars
# Should return JSON array of cars
```

---

## **STEP 7: Build & Deploy Frontend**

```bash
cd /var/www/wajdan-motors

# Build React app
npm install
npm run build

# Output will be in /dist folder
```

---

## **STEP 8: Configure Nginx as Reverse Proxy**

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/wajdan-motors
```

**Add this configuration:**

```nginx
upstream backend {
    server 127.0.0.1:5000;
}

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Redirect HTTP to HTTPS (after SSL setup)
    # return 301 https://$server_name$request_uri;

    # Frontend - React app
    location / {
        root /var/www/wajdan-motors/dist;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff|woff2)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API proxy
    location /admin/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /cars {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**Enable the site:**
```bash
sudo ln -s /etc/nginx/sites-available/wajdan-motors /etc/nginx/sites-enabled/

# Test Nginx config
sudo nginx -t

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

---

## **STEP 9: Setup SSL Certificate (HTTPS)**

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get free SSL from Let's Encrypt
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Follow the prompts (email, agree to terms)
# Choose to redirect HTTP to HTTPS

# Auto-renewal is automatic
sudo systemctl enable certbot.timer
```

**Update .env with HTTPS domain:**
```bash
cd /var/www/wajdan-motors/backend
nano .env
# Change: CORS_ORIGIN=https://your-domain.com
```

**Restart backend:**
```bash
pm2 restart wajdan-backend
```

---

## **STEP 10: Update Frontend Environment**

Update `.env.local` in frontend to use your domain:

```env
VITE_API_URL=https://your-domain.com
```

Rebuild and deploy:
```bash
npm run build

# Copy files to Nginx directory
sudo cp -r dist/* /var/www/wajdan-motors/dist/
sudo chown -R www-data:www-data /var/www/wajdan-motors/dist/
```

---

## **STEP 11: Testing**

1. **Visit your domain:** `https://your-domain.com`
2. **Test frontend:** Should load React app
3. **Test admin login:** Go to `/admin/login`
4. **Test API:**
   ```bash
   curl https://your-domain.com/cars
   ```

---

## **Useful Commands**

### Monitor Backend Logs
```bash
pm2 logs wajdan-backend
```

### Restart Backend
```bash
pm2 restart wajdan-backend
```

### Check Nginx Status
```bash
sudo systemctl status nginx
```

### View Nginx Logs
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Database Backup
```bash
sudo -u postgres pg_dump wajdan_motors > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
sudo -u postgres psql wajdan_motors < backup.sql
```

---

## **Security Checklist**

- ✅ Change default PostgreSQL password
- ✅ Update `ADMIN_PASSWORD` in backend .env
- ✅ Set strong `JWT_SECRET` (32+ characters)
- ✅ Enable SSL/HTTPS
- ✅ Configure firewall:

```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

- ✅ Keep system updated:
```bash
sudo apt update && sudo apt upgrade -y
```

---

## **Update & Maintenance**

### Update Backend Code
```bash
cd /var/www/wajdan-motors
git pull origin main
cd backend
npm install
pm2 restart wajdan-backend
```

### Update Frontend Code
```bash
cd /var/www/wajdan-motors
git pull origin main
npm run build
sudo cp -r dist/* /var/www/wajdan-motors/dist/
sudo systemctl reload nginx
```

---

## **Troubleshooting**

### Backend won't start
```bash
pm2 logs wajdan-backend
# Check error messages
```

### Database connection error
```bash
# Test connection
psql -U wajdan_admin -d wajdan_motors -h localhost
# Check .env credentials match
```

### Nginx 502 Bad Gateway
```bash
# Check if backend is running
pm2 status

# Check if port 5000 is listening
sudo netstat -tulpn | grep 5000
```

### SSL certificate issues
```bash
# Renew certificate
sudo certbot renew

# Check certificate status
sudo certbot certificates
```

---

**Your VPS is now ready for production! 🚀**

For questions, check logs first:
- Backend: `pm2 logs wajdan-backend`
- Nginx: `/var/log/nginx/error.log`
- Database: `psql logs`
