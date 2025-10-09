# ☁️ Cloud Migration Guide - From Managed to Self-Hosted

## What is Cloud Migration? (Explain Like I'm 5)

Imagine you rent an apartment (Vercel + Supabase). It's easy - the landlord fixes everything, but you pay rent forever and must follow their rules.

**Cloud migration** is like buying your own house. It's more work to maintain, but:
- You own it (no monthly rent)
- You control everything (your rules)
- You can customize it however you want
- You're not locked into one landlord

This guide shows you how to move from the "rental apartment" (Vercel + Supabase) to your "own house" (self-hosted infrastructure).

---

## Why We Built Cloud-Agnostic Architecture

### The Problem: Vendor Lock-In

**Vendor lock-in** means you're stuck with one provider. Like having an iPhone and all your apps only work on iPhone - you can't easily switch to Android.

**Example:**
- You build your app on Vercel
- You use Vercel-specific features
- Later, Vercel raises prices 10x
- You can't leave because your code only works on Vercel
- You're trapped! 😱

### Our Solution: Adapter Pattern

We use **adapters** - like universal power plugs that work in any country.

```
Your App Code
     ↓
  Adapter (universal interface)
     ↓
  ┌─────┬─────┬─────┐
  │Vercel│AWS │Azure│  ← You can switch between these!
  └─────┴─────┴─────┘
```

**Benefits:**
1. **Freedom**: Switch providers anytime
2. **Cost Control**: Move to cheaper options
3. **No Surprises**: Providers can't trap you with price hikes
4. **Future-Proof**: New providers? Just add a new adapter!

---

## Current Architecture (Managed Services)

### What You're Using Now:

```
┌─────────────────────────────────────┐
│         Vercel (Hosting)            │
│  - Next.js App                      │
│  - API Routes                       │
│  - Automatic Deployments            │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│      Supabase (Backend)             │
│  - PostgreSQL Database              │
│  - Authentication                   │
│  - File Storage                     │
│  - Real-time Subscriptions          │
└─────────────────────────────────────┘
```

**Monthly Cost:**
- Free tier: $0
- Paid tier: ~$45/month (Vercel Pro $20 + Supabase Pro $25)

**Pros:**
- ✅ Zero maintenance
- ✅ Automatic scaling
- ✅ Built-in security
- ✅ Fast setup

**Cons:**
- ❌ Monthly costs forever
- ❌ Limited customization
- ❌ Vendor lock-in
- ❌ Data not fully under your control

---

## Target Architecture (Self-Hosted)

### What You'll Have After Migration:

```
┌─────────────────────────────────────┐
│    Your Own Server (VPS/Cloud)      │
│  - Next.js App (Docker)             │
│  - PostgreSQL Database              │
│  - MinIO (S3-compatible storage)    │
│  - Nginx (Web server)               │
│  - Custom Auth Service              │
└─────────────────────────────────────┘
```

**Monthly Cost:**
- Small VPS: $5-20/month (DigitalOcean, Hetzner, Linode)
- Medium VPS: $40-80/month (for higher traffic)

**Pros:**
- ✅ Full control
- ✅ Lower long-term costs
- ✅ No vendor lock-in
- ✅ Data sovereignty

**Cons:**
- ❌ You manage everything
- ❌ Need technical knowledge
- ❌ Manual scaling
- ❌ You handle security

---

## Migration Paths

### Path 1: Gradual Migration (Recommended)

**Timeline: 4-8 weeks**

**Week 1-2: Setup Self-Hosted Infrastructure**
1. Rent a VPS (DigitalOcean, Hetzner, Linode)
2. Install Docker and Docker Compose
3. Set up PostgreSQL database
4. Set up MinIO for file storage
5. Configure Nginx as reverse proxy

**Week 3-4: Migrate Database**
1. Export data from Supabase
2. Import data to self-hosted PostgreSQL
3. Update environment variables to point to new database
4. Test thoroughly
5. Keep Supabase as backup during testing

**Week 5-6: Migrate File Storage**
1. Copy files from Supabase Storage to MinIO
2. Update storage adapter configuration
3. Test file uploads/downloads
4. Keep Supabase Storage as backup

**Week 7-8: Migrate Authentication**
1. Implement custom JWT auth service
2. Migrate user accounts
3. Update auth adapter configuration
4. Test login/signup flows
5. Decommission Supabase Auth

**Final Step: Switch DNS**
1. Point your domain to new server
2. Monitor for issues
3. Keep Vercel deployment as backup for 1 week
4. Decommission Vercel if all is well

---

### Path 2: Hybrid Approach (Best of Both Worlds)

Keep some services managed, self-host others:

**Option A: Self-host database, keep Vercel**
- Vercel for hosting (easy deployments)
- Your own PostgreSQL (data control)
- Supabase Storage (convenience)

**Option B: Self-host everything except CDN**
- Your server for app + database
- Cloudflare for CDN (free tier)
- Better performance globally

---

## Step-by-Step Migration Instructions

### Step 1: Rent a VPS

**Recommended Providers:**

| Provider | Price | RAM | Storage | Bandwidth |
|----------|-------|-----|---------|-----------|
| Hetzner | €4.5/mo | 4GB | 40GB | 20TB |
| DigitalOcean | $6/mo | 1GB | 25GB | 1TB |
| Linode | $5/mo | 1GB | 25GB | 1TB |
| Vultr | $6/mo | 1GB | 25GB | 1TB |

**How to Choose:**
- **Start small**: 1-2GB RAM is enough for MVP
- **Location**: Choose server close to your users
- **Scalability**: Can you easily upgrade later?

**Setup Steps:**
1. Create account on chosen provider
2. Create a new "Droplet" or "Instance"
3. Choose Ubuntu 22.04 LTS
4. Select server size (start with $5-6/month option)
5. Add SSH key for secure access
6. Create server

---

### Step 2: Install Docker

SSH into your server:
```bash
ssh root@your-server-ip
```

Install Docker:
```bash
# Update package list
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose -y

# Verify installation
docker --version
docker-compose --version
```

---

### Step 3: Create Docker Compose Configuration

Create a file `docker-compose.yml`:

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: siddu_platform
      POSTGRES_USER: siddu_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  # MinIO (S3-compatible storage)
  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_PASSWORD}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"
    restart: unless-stopped

  # Next.js Application
  app:
    build: .
    environment:
      DATABASE_URL: postgresql://siddu_user:${DB_PASSWORD}@postgres:5432/siddu_platform
      STORAGE_TYPE: s3
      S3_ENDPOINT: http://minio:9000
      S3_BUCKET: uploads
      AUTH_TYPE: jwt
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - minio
    restart: unless-stopped

  # Nginx (Reverse Proxy)
  nginx:
    image: nginx:alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  minio_data:
```

---

### Step 4: Configure Environment Variables

Create `.env` file:

```bash
# Database
DB_PASSWORD=your_secure_password_here

# MinIO
MINIO_USER=admin
MINIO_PASSWORD=your_secure_password_here

# Application
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://siddu_user:${DB_PASSWORD}@postgres:5432/siddu_platform

STORAGE_TYPE=s3
S3_ENDPOINT=http://minio:9000
S3_BUCKET=uploads
S3_ACCESS_KEY=${MINIO_USER}
S3_SECRET_KEY=${MINIO_PASSWORD}

AUTH_TYPE=jwt
JWT_SECRET=your_jwt_secret_here

# Domain
DOMAIN=yourdomain.com
```

---

### Step 5: Migrate Database

**Export from Supabase:**
```bash
# Using Supabase CLI
supabase db dump -f supabase_dump.sql

# Or using pg_dump
pg_dump -h db.your-project.supabase.co -U postgres -d postgres > supabase_dump.sql
```

**Import to Self-Hosted:**
```bash
# Copy dump file to server
scp supabase_dump.sql root@your-server-ip:/root/

# Import to PostgreSQL
docker-compose exec postgres psql -U siddu_user -d siddu_platform < /root/supabase_dump.sql
```

---

### Step 6: Migrate Files

**Export from Supabase Storage:**
```bash
# Use Supabase CLI or custom script
# Download all files from Supabase Storage bucket
```

**Import to MinIO:**
```bash
# Install MinIO client
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
./mc alias set myminio http://your-server-ip:9000 admin your_password

# Create bucket
./mc mb myminio/uploads

# Upload files
./mc cp --recursive ./downloaded-files/ myminio/uploads/
```

---

### Step 7: Update Application Configuration

Update `.env.local`:

```bash
# Change from Supabase to self-hosted
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://siddu_user:password@your-server-ip:5432/siddu_platform

STORAGE_TYPE=s3
S3_ENDPOINT=http://your-server-ip:9000
S3_BUCKET=uploads

AUTH_TYPE=jwt
API_URL=https://yourdomain.com/api
```

---

### Step 8: Deploy Application

```bash
# Build and start all services
docker-compose up -d

# Check logs
docker-compose logs -f app

# Verify services are running
docker-compose ps
```

---

### Step 9: Configure SSL (HTTPS)

**Using Let's Encrypt (Free):**

```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Get SSL certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured automatically
```

---

### Step 10: Point DNS to New Server

1. Go to your domain registrar (Namecheap, GoDaddy, etc.)
2. Update A record to point to your server IP
3. Wait for DNS propagation (5-60 minutes)
4. Test: `https://yourdomain.com`

---

## Cost Comparison

### Managed (Vercel + Supabase)

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Vercel | 100GB bandwidth | $20/mo (Pro) |
| Supabase | 500MB DB, 1GB storage | $25/mo (Pro) |
| **Total** | **$0/mo** | **$45/mo** |

**Annual Cost:** $0 (free tier) or $540/year (paid tier)

---

### Self-Hosted

| Component | Cost |
|-----------|------|
| VPS (4GB RAM) | $10/mo |
| Domain | $12/year |
| Backups | $5/mo |
| **Total** | **$15/mo + $12/year** |

**Annual Cost:** $192/year

**Savings:** $348/year (compared to managed paid tier)

---

## Maintenance Checklist

### Daily
- ✅ Check application logs for errors
- ✅ Monitor server resources (CPU, RAM, disk)

### Weekly
- ✅ Review security logs
- ✅ Check backup integrity
- ✅ Update Docker images

### Monthly
- ✅ Apply security patches
- ✅ Review and optimize database
- ✅ Test disaster recovery

---

## Rollback Plan

If something goes wrong:

1. **Keep Vercel deployment active** for 1-2 weeks after migration
2. **Point DNS back** to Vercel if issues arise
3. **Restore from backup** if database corrupted
4. **Contact support** if stuck

---

## Next Steps

1. ✅ Read this guide thoroughly
2. ✅ Test migration on a staging server first
3. ✅ Backup everything before starting
4. ✅ Follow steps one at a time
5. ✅ Monitor closely after migration

---

**Last Updated**: 2025-01-08

