# 🐳 Docker Setup & Backend Launch Guide

## ✅ Docker is Installed!

Since Docker is installed, you may need to **restart your terminal** or **restart Docker Desktop** for it to be available in the PATH.

---

## 🔄 Step 1: Restart Terminal & Verify Docker

### Option A: Restart PowerShell/Terminal
1. Close this terminal window
2. Open a new PowerShell or Terminal window
3. Navigate to the project:
   ```powershell
   cd c:/Users/dip.bagchi/Downloads/QBI/tableau-replica
   ```
4. Verify Docker:
   ```powershell
   docker --version
   docker compose version
   ```

### Option B: Restart Docker Desktop
1. Open Docker Desktop application
2. Wait for it to fully start (whale icon in system tray)
3. Then try the commands above

---

## 🚀 Step 2: Start Infrastructure Services

Once Docker is working, run these commands:

### Start All Services
```powershell
cd c:/Users/dip.bagchi/Downloads/QBI/tableau-replica

# Start PostgreSQL, Redis, and MinIO
docker compose -f docker/docker-compose.yml up -d

# Wait 30 seconds for services to initialize
Start-Sleep -Seconds 30

# Check if services are running
docker compose -f docker/docker-compose.yml ps
```

You should see:
- ✅ postgres (healthy)
- ✅ redis (healthy)
- ✅ minio (healthy)

---

## 📊 Step 3: Setup Database

### Install Dependencies & Generate Prisma Client
```powershell
cd apps/api

# Install dependencies (if not done)
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed database with test users
npx prisma db seed
```

**Expected Output**:
```
🌱 Seeding database...
✅ Created tenant: Default Organization
✅ Created site: Default Site
✅ Created admin user: admin@tableau-replica.com
✅ Created creator user: creator@tableau-replica.com
✅ Created viewer user: viewer@tableau-replica.com
✅ Created group: All Users
✅ Added users to group
✅ Created project: Default Project
✅ Created data source: Sample Sales Data
✅ Created workbook: Sales Dashboard
✅ Created workbook version: 1
✅ Created view: Sales by Category
✅ Created tags
🎉 Seeding completed successfully!

📝 Test Credentials:
   Admin:   admin@tableau-replica.com / admin123
   Creator: creator@tableau-replica.com / creator123
   Viewer:  viewer@tableau-replica.com / viewer123
```

---

## 🎯 Step 4: Start Backend API

```powershell
# From apps/api directory
npm run start:dev
```

**Expected Output**:
```
[Nest] INFO [NestFactory] Starting Nest application...
[Nest] INFO [InstanceLoader] DatabaseModule dependencies initialized
[Nest] INFO [InstanceLoader] AuthModule dependencies initialized
[Nest] INFO [InstanceLoader] DataSourcesModule dependencies initialized
[Nest] INFO [InstanceLoader] QueryModule dependencies initialized
✅ Database connected
🚀 Application is running on: http://localhost:3002
📚 API Documentation: http://localhost:3002/api/docs
```

---

## ✅ Step 5: Verify Everything is Running

### Check Services Status

**Frontend**:
- URL: http://localhost:3003
- Status: ✅ Already running

**Backend API**:
- URL: http://localhost:3002
- Status: Should be running after Step 4

**API Documentation**:
- URL: http://localhost:3002/api/docs
- Status: Available after backend starts

**Database**:
```powershell
docker compose -f docker/docker-compose.yml ps
```

---

## 🧪 Step 6: Test the API

### Using Swagger UI (Easiest)
1. Open http://localhost:3002/api/docs
2. Click on "POST /api/auth/login"
3. Click "Try it out"
4. Enter:
   ```json
   {
     "email": "admin@tableau-replica.com",
     "password": "admin123"
   }
   ```
5. Click "Execute"
6. Copy the `accessToken` from the response

### Using cURL
```powershell
# Login
curl -X POST http://localhost:3002/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"admin@tableau-replica.com\",\"password\":\"admin123\"}'

# Get current user (replace TOKEN with accessToken from login)
curl -X POST http://localhost:3002/api/auth/me `
  -H "Authorization: Bearer TOKEN"
```

---

## 🎉 Success Checklist

After completing all steps, you should have:

- [x] Docker services running (PostgreSQL, Redis, MinIO)
- [x] Database migrated and seeded
- [x] Backend API running on :3002
- [x] Frontend running on :3003
- [x] API documentation accessible
- [x] Test users created
- [x] Sample data loaded

---

## 🔧 Troubleshooting

### Docker command not found
**Solution**: Restart your terminal or add Docker to PATH:
```powershell
$env:Path += ";C:\Program Files\Docker\Docker\resources\bin"
```

### Port already in use
**Solution**: Check and kill the process:
```powershell
# Check what's using port 3002
netstat -ano | findstr :3002

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

### Database connection error
**Solution**: Ensure Docker services are healthy:
```powershell
docker compose -f docker/docker-compose.yml ps
docker compose -f docker/docker-compose.yml logs postgres
```

### Prisma client not generated
**Solution**: Generate it manually:
```powershell
cd apps/api
npx prisma generate
```

---

## 📚 Quick Commands Reference

### Docker
```powershell
# Start services
docker compose -f docker/docker-compose.yml up -d

# Stop services
docker compose -f docker/docker-compose.yml down

# View logs
docker compose -f docker/docker-compose.yml logs -f

# Restart services
docker compose -f docker/docker-compose.yml restart
```

### Backend
```powershell
cd apps/api

# Start development server
npm run start:dev

# View Prisma Studio (database GUI)
npx prisma studio
```

### Frontend
```powershell
cd apps/web

# Start development server
npm run dev
```

---

## 🎯 Next Steps After Backend is Running

1. **Test Authentication**
   - Login via Swagger UI
   - Get user info
   - Test refresh token

2. **Create a Data Source**
   - Use the sample CSV file
   - Test connection
   - View schema

3. **Execute a Query**
   - Create a simple VizSpec
   - Execute query
   - View results

4. **Build Frontend Pages**
   - Login page
   - Data source management
   - Simple visualization

---

## 📊 Current Status

| Service | Port | Status | URL |
|---------|------|--------|-----|
| Frontend | 3003 | ✅ Running | http://localhost:3003 |
| Backend API | 3002 | ⏳ Pending | http://localhost:3002 |
| API Docs | 3002 | ⏳ Pending | http://localhost:3002/api/docs |
| PostgreSQL | 5432 | ⏳ Pending | localhost:5432 |
| Redis | 6379 | ⏳ Pending | localhost:6379 |
| MinIO | 9000 | ⏳ Pending | localhost:9000 |

---

**Ready to proceed? Restart your terminal and run the commands above!** 🚀
