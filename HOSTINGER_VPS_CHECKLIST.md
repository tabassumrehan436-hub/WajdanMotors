# 🚀 Hostinger VPS Deployment - Quick Checklist

Use this checklist to track your deployment progress.

## Pre-Deployment

- [ ] Hostinger VPS Business Plan activated
- [ ] SSH access credentials ready
- [ ] Domain name registered
- [ ] Git repository ready (with code pushed)

## Server Setup (SSH)

- [ ] Connected to VPS via SSH
- [ ] System updated: `sudo apt update && sudo apt upgrade -y`
- [ ] Node.js 18+ installed: `node --version`
- [ ] PostgreSQL installed: `psql --version`
- [ ] Nginx installed
- [ ] PM2 installed globally: `npm install -g pm2`

## Database Setup

- [ ] PostgreSQL service started: `sudo systemctl start postgresql`
- [ ] Database created: `wajdan_motors`
- [ ] Database user created: `wajdan_admin`
- [ ] Database user password set
- [ ] Database tables created (cars table)
- [ ] Connection tested: `psql -U wajdan_admin -d wajdan_motors`

## Backend Deployment

- [ ] Backend code cloned/uploaded to `/var/www/wajdan-motors/backend`
- [ ] `.env` file created with correct credentials:
  - [ ] `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
  - [ ] `ADMIN_PASSWORD` set
  - [ ] `JWT_SECRET` set (32+ characters)
  - [ ] `CORS_ORIGIN` set to your domain
- [ ] Dependencies installed: `npm install`
- [ ] Migration run: `npm run migrate`
- [ ] PM2 started: `pm2 start src/server.js --name "wajdan-backend"`
- [ ] PM2 saved: `pm2 startup` and `pm2 save`
- [ ] Backend tested: `curl http://localhost:5000/cars`

## Frontend Deployment

- [ ] Frontend code in `/var/www/wajdan-motors`
- [ ] Dependencies installed: `npm install`
- [ ] Build created: `npm run build`
- [ ] Build files copied to `/var/www/wajdan-motors/dist`

## Nginx Setup

- [ ] Nginx config created: `/etc/nginx/sites-available/wajdan-motors`
- [ ] Config symlinked to sites-enabled
- [ ] Nginx config tested: `sudo nginx -t`
- [ ] Nginx started: `sudo systemctl start nginx`
- [ ] Nginx enabled on boot: `sudo systemctl enable nginx`

## SSL/HTTPS Certificate

- [ ] Certbot installed: `sudo apt install -y certbot python3-certbot-nginx`
- [ ] SSL certificate obtained: `sudo certbot --nginx -d your-domain.com`
- [ ] HTTP redirects to HTTPS (auto-configured by Certbot)
- [ ] Certificate auto-renewal enabled

## Security

- [ ] Firewall configured:
  - [ ] SSH allowed: `sudo ufw allow 22/tcp`
  - [ ] HTTP allowed: `sudo ufw allow 80/tcp`
  - [ ] HTTPS allowed: `sudo ufw allow 443/tcp`
  - [ ] Firewall enabled: `sudo ufw enable`
- [ ] PostgreSQL password changed from default
- [ ] All `.env` passwords are strong (12+ characters)
- [ ] Backend `.env` not exposed publicly
- [ ] SSH key used instead of password when possible

## Testing

- [ ] Domain resolves correctly
- [ ] Frontend loads: `https://your-domain.com`
- [ ] Frontend is HTTPS (no mixed content warnings)
- [ ] Admin login page loads: `https://your-domain.com/admin/login`
- [ ] API endpoint works: `curl https://your-domain.com/cars`
- [ ] Can login with admin credentials
- [ ] Can view cars in dashboard
- [ ] Can create/edit/delete cars

## Monitoring

- [ ] PM2 logs checked: `pm2 logs wajdan-backend`
- [ ] Nginx logs checked: `sudo tail -f /var/log/nginx/access.log`
- [ ] Database is running: `sudo systemctl status postgresql`
- [ ] Backend process running: `pm2 status`

## Backups

- [ ] Database backup script created
- [ ] First backup taken: `sudo -u postgres pg_dump wajdan_motors > backup.sql`
- [ ] Backup stored securely

## Post-Deployment

- [ ] Update Hostinger DNS if needed
- [ ] Test all admin features
- [ ] Test all user-facing features
- [ ] Monitor logs for errors
- [ ] Plan regular updates and backups

---

## Important Notes

- **Backend runs on:** `http://localhost:5000`
- **Frontend served by:** Nginx on port 80/443
- **Database:** PostgreSQL on port 5432
- **Total server:** Handles both frontend + backend from one VPS

---

## Quick Command Reference

```bash
# Status checks
pm2 status                          # Backend status
sudo systemctl status nginx         # Nginx status
sudo systemctl status postgresql    # Database status

# Logs
pm2 logs wajdan-backend             # Backend logs
sudo tail -f /var/log/nginx/access.log    # Access logs
sudo tail -f /var/log/nginx/error.log     # Error logs

# Restart services
pm2 restart wajdan-backend
sudo systemctl restart nginx
sudo systemctl restart postgresql

# Updates
cd /var/www/wajdan-motors && git pull
npm run build
pm2 restart wajdan-backend
```

---

**Once all checkboxes are ✅, your deployment is complete!**
