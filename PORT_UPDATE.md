# Port Update Summary

## ✅ Ports Updated

### Backend API: 3001 → 3002
### Frontend: 3000 → 3003

All port references have been updated throughout the project.

---

## Files Updated:

### **Backend Configuration**
- ✅ `apps/api/src/main.ts` - Default port changed to 3002
- ✅ `apps/api/.env.example` - Updated:
  - `PORT=3002`
  - `API_URL="http://localhost:3002"`
  - `WEB_URL="http://localhost:3003"`
  - `OIDC_CALLBACK_URL="http://localhost:3002/auth/callback"`
  - `SAML_CALLBACK_URL="http://localhost:3002/auth/saml/callback"`

### **Frontend Configuration**
- ✅ `apps/web/.env.example` - Updated:
  - `NEXT_PUBLIC_API_URL="http://localhost:3002"`

### **Database Seed**
- ✅ `apps/api/prisma/seed.ts` - Updated:
  - `allowedEmbedDomains: ['localhost:3003']`

### **Documentation Files**
- ✅ `README.md` - All port references updated
- ✅ `QUICKSTART.md` - All port references updated
- ✅ `SETUP_COMPLETE.md` - All port references updated
- ✅ `PROJECT_STRUCTURE.md` - Port references updated
- ✅ `BACKEND_COMPLETE.md` - All port references updated
- ✅ `apps/web/README.md` - Port references updated

---

## New URLs:

- **Frontend**: http://localhost:3003
- **Backend API**: http://localhost:3002
- **API Documentation**: http://localhost:3002/api/docs

---

## Environment Variables:

### Backend (`apps/api/.env.example`)
```bash
PORT=3002
API_URL="http://localhost:3002"
WEB_URL="http://localhost:3003"
```

### Frontend (`apps/web/.env.example`)
```bash
NEXT_PUBLIC_API_URL="http://localhost:3002"
```

---

## Testing:

### Start Backend:
```bash
cd apps/api
npm run start:dev
```
Access at: http://localhost:3002

### Start Frontend:
```bash
cd apps/web
npm run dev
```
Access at: http://localhost:3003

---

## Quick Verification:

After starting both servers:
- Frontend: http://localhost:3003
- Backend API: http://localhost:3002
- Swagger Docs: http://localhost:3002/api/docs

All curl examples in documentation now use port 3002 for the API.

---

**Status**: ✅ Complete
- Backend: Port 3002
- Frontend: Port 3003
- All references updated across configuration and documentation files
