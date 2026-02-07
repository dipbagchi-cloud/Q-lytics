# 🐳 Docker Desktop Startup Required

## ⚠️ Docker Desktop is Not Running

Docker is installed, but **Docker Desktop application needs to be started**.

---

## 🚀 Quick Fix (2 minutes)

### Step 1: Start Docker Desktop
1. Press `Windows Key`
2. Type "Docker Desktop"
3. Click on "Docker Desktop" to launch it
4. Wait for the whale icon to appear in the system tray (bottom-right)
5. Wait until the whale icon stops animating (means Docker is ready)

**This usually takes 30-60 seconds.**

### Step 2: Verify Docker is Running
Open a new terminal and run:
```powershell
docker info
```

You should see output with "Server Version" and other details.

---

## 🎯 Once Docker Desktop is Running

Run these commands in order:

### 1. Start Infrastructure Services
```powershell
cd c:/Users/dip.bagchi/Downloads/QBI/tableau-replica

docker compose -f docker/docker-compose.yml up -d
```

**Expected Output**:
```
[+] Running 4/4
 ✔ Network tableau-replica_default  Created
 ✔ Container postgres               Started
 ✔ Container redis                  Started
 ✔ Container minio                  Started
```

### 2. Wait for Services to Initialize (30 seconds)
```powershell
Start-Sleep -Seconds 30
```

### 3. Verify Services are Running
```powershell
docker compose -f docker/docker-compose.yml ps
```

**Expected Output**:
```
NAME       IMAGE              STATUS
postgres   postgres:16        Up (healthy)
redis      redis:7-alpine     Up (healthy)
minio      minio/minio        Up (healthy)
```

---

## 📊 Next Steps After Docker is Running

### 4. Setup Database
```powershell
cd apps/api

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database
npx prisma db seed
```

### 5. Start Backend API
```powershell
npm run start:dev
```

---

## ✅ Success Indicators

After all steps:
- ✅ Docker Desktop whale icon is active in system tray
- ✅ `docker info` shows server information
- ✅ `docker compose ps` shows 3 healthy containers
- ✅ Backend API starts on http://localhost:3002
- ✅ Frontend already running on http://localhost:3003

---

## 🔧 Troubleshooting

### Docker Desktop won't start?
- **Solution 1**: Restart your computer
- **Solution 2**: Ensure virtualization is enabled in BIOS
- **Solution 3**: Run Docker Desktop as Administrator

### "Docker daemon is not running"?
- **Solution**: Start Docker Desktop application and wait for it to fully load

### Containers fail to start?
- **Solution**: Check Docker Desktop logs in the application
- **Alternative**: Restart Docker Desktop

---

## 📚 Quick Reference

### Docker Desktop Status
- **Green whale icon**: Docker is running ✅
- **Animated whale icon**: Docker is starting ⏳
- **No whale icon**: Docker is not running ❌

### Essential Commands
```powershell
# Check Docker status
docker info

# Start services
docker compose -f docker/docker-compose.yml up -d

# Check service status
docker compose -f docker/docker-compose.yml ps

# View logs
docker compose -f docker/docker-compose.yml logs -f

# Stop services
docker compose -f docker/docker-compose.yml down
```

---

## 🎯 Current Status

| Component | Status |
|-----------|--------|
| Docker Installed | ✅ Yes |
| Docker Desktop Running | ❌ Needs to be started |
| Terminal Restarted | ✅ Yes |
| Infrastructure Services | ⏳ Waiting for Docker Desktop |
| Backend API | ⏳ Waiting for database |
| Frontend | ✅ Running on :3003 |

---

## 🚀 Action Required

**Please start Docker Desktop now!**

1. Launch Docker Desktop application
2. Wait for it to fully start (whale icon in system tray)
3. Then run the commands above

**Time needed**: ~2 minutes

---

**Once Docker Desktop is running, you'll be ready to start the backend!** 🎉
