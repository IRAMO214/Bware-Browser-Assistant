# Deployment & Operations Guide

Complete guide for deploying, maintaining, and scaling Bware.

---

## 📋 Table of Contents

1. [Local Development](#local-development)
2. [Production Deployment](#production-deployment)
3. [Maintenance](#maintenance)
4. [Troubleshooting](#troubleshooting)
5. [Monitoring](#monitoring)
6. [Security Hardening](#security-hardening)

---

## Local Development

### Setup

```bash
# Clone/navigate to project
cd c:\bware_project

# Backend setup
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

pip install -r requirements.txt

# Start backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend Development

```bash
# Chrome extensions auto-reload changes
# Navigate to chrome://extensions/
# Enable "Developer mode"
# Click "Load unpacked" → select frontend/

# Edit files in frontend/ and refresh page
# F5 = refresh page content
# Ctrl+Shift+R = hard refresh including cache
```

### Testing Locally

```bash
# Test backend API
curl -X POST http://127.0.0.1:8000/audit \
  -H "Content-Type: application/json" \
  -d '{"reviews":["Great!"],"chat":[],"scarcity":{}}'

# Monitor backend logs
# Watch terminal where uvicorn is running
```

---

## Production Deployment

### Prerequisites

- Python 3.8+ on server
- Chrome browser on clients
- Network connectivity (client to server)

### Backend Deployment (Cloud/Server)

#### Option 1: Linux Server with Systemd

1. **Install dependencies**
```bash
sudo apt-get update
sudo apt-get install python3-pip python3-venv git
```

2. **Clone application**
```bash
git clone <repo-url> /opt/bware
cd /opt/bware/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

3. **Create systemd service**
```bash
sudo nano /etc/systemd/system/bware.service
```

Add:
```ini
[Unit]
Description=Bware Backend API
After=network.target

[Service]
Type=notify
User=www-data
WorkingDirectory=/opt/bware/backend
Environment="PATH=/opt/bware/backend/venv/bin"
ExecStart=/opt/bware/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

4. **Start service**
```bash
sudo systemctl enable bware
sudo systemctl start bware
sudo systemctl status bware
```

#### Option 2: Docker Deployment

1. **Create Dockerfile**
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

2. **Build and run**
```bash
docker build -t bware-backend .
docker run -d -p 8000:8000 bware-backend
```

#### Option 3: Gunicorn (Production WSGI)

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app
```

### Frontend Deployment (Chrome Web Store)

1. **Prepare extension**
   - Update version in manifest.json
   - Update API_URL to production backend
   - Test thoroughly

2. **Package extension**
   - Go to chrome://extensions/
   - Enable Developer mode
   - Click "Pack extension"
   - Select frontend/ folder

3. **Submit to Chrome Web Store**
   - Create Chrome developer account
   - Pay one-time $5 fee
   - Upload .crx file
   - Fill out store listing
   - Wait for approval (usually 24-48 hours)

4. **Users install from store**
   - Search for "Bware Threat Auditor"
   - Click "Add to Chrome"
   - Automatically updated by Chrome

---

## Maintenance

### Regular Tasks

#### Daily
- Monitor error logs
- Check performance metrics
- Respond to user issues

#### Weekly
- Review audit data patterns
- Check for security alerts
- Update documentation

#### Monthly
- Performance analysis
- Security audit
- Update dependencies (if needed)
- Backup configuration

#### Quarterly
- Major version planning
- User feedback review
- Security assessment
- Capacity planning

### Updating

#### Backend Updates

```bash
# Stop service
sudo systemctl stop bware

# Update code
cd /opt/bware
git pull origin main

# Update dependencies
source backend/venv/bin/activate
pip install -r backend/requirements.txt --upgrade

# Start service
sudo systemctl start bware
```

#### Extension Updates

```bash
# Update frontend files
# Edit version in manifest.json

# Package new version
# Go to chrome://extensions/
# Click "Pack extension"

# Submit to Chrome Web Store or auto-update
```

### Backup Strategy

```bash
# Backup configuration
cp -r /opt/bware /backup/bware-$(date +%Y%m%d)

# Backup database (if added)
mysqldump bware_db > bware-$(date +%Y%m%d).sql

# Store offsite
# Upload to S3, GitHub, or cloud storage
```

---

## Monitoring

### Health Checks

#### Backend Health
```bash
# Check if running
curl -s http://server:8000/ | grep "running"

# Create monitoring script
#!/bin/bash
while true; do
    curl -s http://localhost:8000/ > /dev/null
    if [ $? -ne 0 ]; then
        echo "Backend down!" | mail -s "Alert" admin@example.com
        systemctl restart bware
    fi
    sleep 300
done
```

#### Performance Metrics
```bash
# Monitor memory
ps aux | grep uvicorn

# Monitor connections
netstat -an | grep 8000

# Monitor response time
time curl -X POST http://server:8000/audit -d '...'
```

### Logging

#### Enable Detailed Logging
```python
# In app/main.py
import logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('bware.log'),
        logging.StreamHandler()
    ]
)
```

#### Log Locations
```bash
# Systemd logs
journalctl -u bware -f

# Application logs
tail -f /var/log/bware.log

# Python logs
tail -f bware.log
```

#### Log Rotation
```bash
# Create logrotate config
sudo nano /etc/logrotate.d/bware
```

Add:
```
/opt/bware/backend/bware.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        systemctl reload bware > /dev/null 2>&1 || true
    endscript
}
```

---

## Troubleshooting

### Backend Issues

#### Port Already in Use
```bash
# Find process using port 8000
lsof -i :8000
# Kill process
kill -9 <PID>
```

#### High Memory Usage
```bash
# Check memory
top -p <PID>

# Restart service
systemctl restart bware

# Check for memory leaks in code
```

#### Slow Response Times
```bash
# Check server load
uptime

# Check network latency
ping server

# Profile application
python -m cProfile -s cumulative app/main.py
```

### Frontend Issues

#### Extension Not Loading
```bash
# Verify manifest.json syntax
# Check browser console (F12)
# Reload extension
# Try incognito window
```

#### API Connection Error
```bash
# Verify API URL in frontend/js/app.js
# Test connectivity: curl http://api-server:8000/
# Check firewall rules
# Verify backend running: systemctl status bware
```

#### Slow Analysis
```bash
# Check page size
# Monitor network tab
# Check browser cache
# Try different website
```

---

## Security Hardening

### Production Security Checklist

- [ ] Enable HTTPS/TLS
- [ ] Add authentication (JWT/API keys)
- [ ] Implement rate limiting
- [ ] Add CORS configuration
- [ ] Enable CSRF protection
- [ ] Add request validation
- [ ] Hide error details from clients
- [ ] Enable security headers
- [ ] Setup WAF (Web Application Firewall)
- [ ] Regular security audits

### HTTPS Setup (Let's Encrypt)

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com

# Update uvicorn to use HTTPS
uvicorn app.main:app \
  --host 0.0.0.0 --port 443 \
  --ssl-keyfile=/etc/letsencrypt/live/yourdomain.com/privkey.pem \
  --ssl-certfile=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
```

### Authentication Setup

```python
# In app/main.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthCredentials

security = HTTPBearer()

@app.post("/audit")
async def audit(data: dict, credentials: HTTPAuthCredentials = Depends(security)):
    if credentials.credentials != "your-secret-token":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    return run_audit(data)
```

### Rate Limiting

```bash
# Install dependencies
pip install slowapi

# In app/main.py
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.post("/audit")
@limiter.limit("100/minute")
async def audit(request: Request, data: dict):
    return run_audit(data)
```

### Security Headers

```python
# In app/main.py
from fastapi.middleware import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response
```

---

## Scaling

### Horizontal Scaling

```bash
# Run multiple instances
# Use load balancer (nginx)

# nginx config
upstream bware {
    server 127.0.0.1:8000;
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;
}

server {
    listen 80;
    location / {
        proxy_pass http://bware;
    }
}
```

### Vertical Scaling

- Upgrade server CPU
- Increase RAM
- Use SSD storage
- Optimize code

### Database (if added)

```bash
# Use PostgreSQL for persistence
# Cache results in Redis
# Implement CDN for frontend
```

---

## Testing in Production

### Smoke Testing
```bash
# Quick health check
curl -X POST http://api.example.com/audit \
  -H "Content-Type: application/json" \
  -d '{"reviews":[],"chat":[],"scarcity":{}}'
```

### Load Testing
```bash
# Install Apache Bench
# Test with varying load
ab -n 1000 -c 100 http://api.example.com/

# Or use wrk
wrk -t12 -c400 -d30s http://api.example.com/
```

### Regression Testing
```bash
# Test on sample datasets
# Verify consistent results
# Check performance metrics
```

---

## Incident Response

### If Backend Goes Down

1. **Check status**
```bash
systemctl status bware
journalctl -u bware -n 50
```

2. **Attempt restart**
```bash
systemctl restart bware
```

3. **If still down**
```bash
# Check logs for errors
tail -f /var/log/bware.log

# Check disk space
df -h

# Check memory
free -m

# Restart server if needed
sudo reboot
```

4. **Notify users**
```
Send status update about ongoing issue
```

### If Performance Degrades

1. Check server load
2. Monitor database queries
3. Review recent code changes
4. Restart service or scale up
5. Analyze root cause

---

## Disaster Recovery

### Backup Procedure
```bash
# Daily automated backup
0 2 * * * tar czf /backup/bware-$(date +\%Y\%m\%d).tar.gz /opt/bware/
```

### Recovery Procedure
```bash
# Restore from backup
tar xzf /backup/bware-20240504.tar.gz -C /opt/
systemctl restart bware
```

### RTO/RPO Goals
- **RTO** (Recovery Time Objective): 1 hour
- **RPO** (Recovery Point Objective): 24 hours

---

## Documentation

### Keep Updated
- [ ] Architecture diagrams
- [ ] Deployment procedures
- [ ] Troubleshooting guides
- [ ] Security procedures
- [ ] Runbooks for common tasks

### Version Control
```bash
# Keep documentation in Git
git add docs/
git commit -m "Update deployment guide"
git push
```

---

## Checklists

### Pre-Deployment
- [ ] Code reviewed
- [ ] Tests passing
- [ ] Security audit complete
- [ ] Documentation updated
- [ ] Backups created
- [ ] Monitoring configured

### Post-Deployment
- [ ] Service running
- [ ] Health checks passing
- [ ] Monitoring active
- [ ] Logs clean
- [ ] Performance acceptable

### Monthly Maintenance
- [ ] Review logs
- [ ] Update dependencies
- [ ] Security patches applied
- [ ] Backups verified
- [ ] Performance reviewed

---

## Support & Contact

For deployment help:
1. Check troubleshooting section
2. Review logs in detail
3. Test with curl first
4. Try on fresh installation
5. Document and share findings

---

**Last Updated**: May 4, 2026  
**Version**: 2.0  
**Status**: Production Ready