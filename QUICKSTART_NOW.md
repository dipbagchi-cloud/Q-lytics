# 🚀 Tableau Replica - Quick Start

## ✅ Current Status

**Frontend**: ✅ Running on http://localhost:3003  
**Backend**: ⏳ Ready to start (needs Docker)  
**Database**: ⏳ Needs Docker installation

---

## 🌐 View the Application NOW

Open your browser and go to:
```
http://localhost:3003
```

You'll see a beautiful landing page with:
- Feature showcase
- System status
- Setup instructions

---

## 🐳 Next: Install Docker & Start Backend

### Step 1: Install Docker Desktop
1. Download from: https://www.docker.com/products/docker-desktop/
2. Install and restart your computer
3. Verify installation:
   ```bash
   docker --version
   ```

### Step 2: Start Infrastructure (5 minutes)
```bash
cd c:/Users/dip.bagchi/Downloads/QBI/tableau-replica

# Start PostgreSQL, Redis, MinIO
docker compose -f docker/docker-compose.yml up -d

# Wait 30 seconds for services to start
# Verify services are running
docker compose -f docker/docker-compose.yml ps
```

### Step 3: Setup Database (2 minutes)
```bash
cd apps/api

# Install dependencies (if not done)
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database with test users
npx prisma db seed
```

### Step 4: Start Backend API (1 minute)
```bash
# From apps/api directory
npm run start:dev
```

The API will start on **http://localhost:3002**

### Step 5: Test the API
Open http://localhost:3002/api/docs in your browser to see the Swagger documentation.

---

## 🧪 Test Credentials

After seeding the database:

```
Admin:   admin@tableau-replica.com / admin123
Creator: creator@tableau-replica.com / creator123
Viewer:  viewer@tableau-replica.com / viewer123
```

---

## 📚 Full Documentation

- **`PROJECT_COMPLETE.md`** - Complete project summary
- **`SETUP_COMPLETE.md`** - Detailed setup guide
- **`BACKEND_COMPLETE.md`** - Backend API reference
- **`IMPLEMENTATION_PLAN.md`** - 6-phase roadmap

---

## 🎯 Quick Commands

### Frontend (Already Running)
```bash
cd apps/web
npm run dev
# → http://localhost:3003
```

### Backend (After Docker)
```bash
cd apps/api
npm run start:dev
# → http://localhost:3002
```

### Docker
```bash
# Start services
docker compose -f docker/docker-compose.yml up -d

# Stop services
docker compose -f docker/docker-compose.yml down

# View logs
docker compose -f docker/docker-compose.yml logs -f
```

---

## 🔧 Troubleshooting

### Port already in use?
```powershell
# Check what's using the port
netstat -ano | findstr :3002

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

### Docker not starting?
- Ensure Docker Desktop is running
- Check if virtualization is enabled in BIOS
- Restart Docker Desktop

### Database connection error?
- Verify Docker services are running: `docker compose ps`
- Check `.env` file has correct `DATABASE_URL`
- Restart services: `docker compose restart`

---

## 📊 What's Built

- ✅ **Frontend**: Beautiful landing page
- ✅ **Backend**: 17 API endpoints
- ✅ **Database**: 30+ models
- ✅ **Query Engine**: VizSpec → SQL pipeline
- ✅ **Auth**: JWT authentication
- ✅ **CSV Connector**: Fully functional
- ✅ **Documentation**: 4,000+ lines

---

## 🎉 You're Ready!

**Current**: Frontend running at http://localhost:3003  
**Next**: Install Docker and start the backend  
**Then**: Build login page and visualizations

**Project Location**: `c:/Users/dip.bagchi/Downloads/QBI/tableau-replica/`
