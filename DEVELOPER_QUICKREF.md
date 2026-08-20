# Developer's Quick Reference

## Project: AI Console - Pepsico POC Genie DB MERN

**Type**: Full-stack React + Python FastAPI  
**Purpose**: AI-powered business intelligence dashboard using Databricks Genie  
**Tech Stack**: React 19, TypeScript, Vite, TailwindCSS, FastAPI, Python 3.12+  

---

## 🚀 Quick Start (30 seconds)

```bash
# Terminal 1: Backend
cd genie_client_project
pip install -r requirements.txt
python server.py
# → http://localhost:8000

# Terminal 2: Frontend
cd ..
npm install
npm run dev
# → http://localhost:5173
```

**Then**: Open `http://localhost:5173` → Click Connect → Authenticate → Query

---

## 📁 Project Structure

```
Root/
├── src/                          # React frontend
│   ├── LightHouseConsole.tsx          # Main app (2000+ lines)
│   ├── GenieWorkspaceRedesign.tsx # Workspace view
│   └── components/
│       └── InteractiveDataTable.tsx
├── genie_client_project/        # Python backend
│   ├── server.py                # FastAPI routes
│   ├── main.py                  # Example usage
│   └── genie_client/            # Core package
│       ├── genie.py             # Genie client
│       ├── oauth.py             # OAuth flow
│       ├── http_client.py       # HTTP requests
│       ├── token_store.py       # Token persistence
│       └── config.py            # Configuration
├── package.json                 # Node dependencies
├── requirements.txt             # Python dependencies
└── vite.config.ts              # Vite config
```

---

## 🔧 Configuration

### Backend Credentials (MUST UPDATE)

**File**: `genie_client_project/server.py` (lines 41-42)

```python
WORKSPACE_URL = "https://adb-1689367647984766.6.azuredatabricks.net"  # Your workspace
SPACE_ID = "01f142060b501625ba27f6e32db67645"  # Your Genie space
```

### Frontend API Endpoint

**File**: `src/LightHouseConsole.tsx` (line 50)

```typescript
const API_BASE = 'http://localhost:8000';  // Backend URL
```

### Key Ports

| Service | Port | Usage |
|---------|------|-------|
| Frontend | 5173 | React UI |
| Backend | 8000 | FastAPI API |
| OAuth Callback | 8020 | Databricks callback |

---

## 📊 Data Flow

```
User Browser                   FastAPI Backend            Databricks Cloud
    │                              │                          │
    │─ (1) Login ──────────────→  │─ (2) OAuth Flow ────→    │
    │                              │                          │
    │←──────── (7) Auth OK ────────│←─ (6) Token ────────     │
    │                              │                          │
    │─ (3) Query ───────────────→  │─ (4) Send to Genie ──→   │
    │                              │                          │
    │                              │─ (5) Poll Response ──→   │
    │←────────── (8) Results ─────│←──────────────────────    │
    │                              │                          │
```

---

## 🔐 Authentication Flow

1. **User clicks Connect**
2. Frontend calls `POST /login`
3. Backend generates OAuth URL
4. Browser opens Databricks OAuth
5. User authenticates
6. Databricks redirects to `http://localhost:8020/callback`
7. Backend exchanges code for access token
8. Token saved to `~/.genie/token.json`
9. Frontend shows authenticated state
10. Automatic refresh before expiration

---

## 💬 Query Processing

```
Frontend                     Backend                     Databricks Genie
    │                            │                          │
    │─ POST /ask ──────────────→ │                          │
    │  (question)               │─ Create Conversation ──→  │
    │                            │                          │
    │                            │─ POST Message ──────────→ │
    │                            │                          │
    │                            │─ Poll Messages (every 2s)│
    │                            │←─ Status: PENDING ───────│
    │                            │←─ Status: COMPLETED ─────│
    │                            │                          │
    │← Response ────────────────│← Fetch Attachments ───→   │
    │  (table/chart/text)       │                          │
    │
    │─ Render Results
```

---

## 📚 Key Files Quick Reference

### Frontend

| File | Purpose | Key Content |
|------|---------|-------------|
| `LightHouseConsole.tsx` | Main UI | Nav, auth, query input, state mgmt |
| `GenieWorkspaceRedesign.tsx` | Workspace | Conversations, results display |
| `InteractiveDataTable.tsx` | Table UI | Render tabular data |
| `parseTabularResponse.ts` | Parser | Convert API → table format |

### Backend

| File | Purpose | Key Content |
|------|---------|-------------|
| `server.py` | FastAPI app | Routes: /login, /ask, /profile, /reset |
| `genie.py` | Client | auth, ask(), polling |
| `oauth.py` | OAuth | authorize(), refresh() |
| `http_client.py` | HTTP | Authenticated requests, retries |
| `token_store.py` | Storage | Save/load tokens |
| `callback_server.py` | Server | Listen for OAuth callback |

---

## 🎯 Main API Endpoints

### Authentication

**POST /login**
- Start OAuth login flow
- Returns: Auth URL

**GET /auth/callback**
- Receive OAuth callback
- Params: `code`, `state`
- Returns: User identity JSON

**POST /reset**
- Clear session
- Deletes token

### Queries

**POST /ask**
- Request body:
  ```json
  {
    "question": "What is total sales?",
    "conversation_id": null,
    "create_new_conversation": true
  }
  ```
- Returns: Query results with attachments

**GET /profile**
- Get authenticated user info
- Returns: `{ "firstName": "...", "email": "..." }`

---

## 🛠️ Development Commands

### Frontend
```bash
npm run dev      # Start dev server (5173)
npm run build    # Build for production
npm run lint     # Run linter
npm run preview  # Preview production build
```

### Backend
```bash
python server.py                    # Start server (8000)
python main.py                      # Run example
pytest tests/test_genie_client.py   # Run tests
```

---

## ⚡ Common Tasks

### Add New API Endpoint

**File**: `genie_client_project/server.py`

```python
@app.post("/my-endpoint")
async def my_endpoint(request: MyRequestModel):
    # Your logic here
    return {"status": "success"}
```

### Add New Frontend Component

**File**: `src/components/MyComponent.tsx`

```typescript
import React from 'react';

interface MyComponentProps {
  data: any[];
  onAction?: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ data, onAction }) => {
  return <div>{/* Your JSX */}</div>;
};

export default MyComponent;
```

### Add Python Dependency

```bash
cd genie_client_project
pip install package_name
pip freeze > requirements.txt
```

### Add Node Dependency

```bash
npm install package_name
# Auto-updates package.json
```

---

## 🐛 Debugging

### Backend Debug Logging

```python
import logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)
logger.debug("Debug message")
logger.info("Info message")
logger.error("Error message")
```

### Frontend Debug Logging

```typescript
console.log("Debug:", data);
console.error("Error:", error);

// In browser DevTools (F12)
// → Console tab shows all logs
```

### Test Backend Endpoint

```bash
# Test /profile endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/profile

# Test /health
curl http://localhost:8000/health
```

### Test Frontend API Call

```typescript
// In browser console (F12)
fetch('http://localhost:8000/profile')
  .then(r => r.json())
  .then(data => console.log(data));
```

---

## 🚨 Common Errors & Quick Fixes

| Error | Fix |
|-------|-----|
| Port 8000 in use | `lsof -i :8000 \| grep LISTEN \| awk '{print $2}' \| xargs kill -9` |
| Module not found | Ensure in `genie_client_project/` directory |
| CORS error | Check backend running on port 8000 |
| 401 Unauthorized | Verify workspace URL & space ID |
| Token expired | Clear `~/.genie/token.json` and re-login |
| Query timeout | Increase `POLL_TIMEOUT_SECONDS` in config |

---

## 📋 Before Committing Code

```bash
# Frontend
npm run lint       # Check for linting errors
npm run build      # Verify build succeeds

# Backend
pytest             # Run all tests
python -m py_compile genie_client_project/**/*.py  # Check syntax
```

---

## 🔑 Environment Variables & Secrets

### Stored Locally

```
~/.genie/token.json
  - access_token (bearer token)
  - refresh_token (for auto-refresh)
  - expires_in (expiration time)
```

### Hardcoded in server.py (UPDATE BEFORE DEPLOYMENT)

```python
WORKSPACE_URL = "https://adb-xxxxx.azuredatabricks.net"
SPACE_ID = "01f142060b501625ba27f6e32db67645"
```

### For Production

Should use environment variables:
```bash
export DATABRICKS_WORKSPACE_URL="https://..."
export DATABRICKS_SPACE_ID="..."
export DATABRICKS_CLIENT_ID="..."
```

---

## 📖 Documentation Files

| File | Purpose |
|------|---------|
| `PROJECT_GUIDE.md` | Complete project overview & setup |
| `QUICKSTART.md` | 5-minute local setup guide |
| `ARCHITECTURE.md` | Deep dive into code structure & flows |
| `CODE_REFERENCE.md` | Detailed file-by-file breakdown |
| `TROUBLESHOOTING.md` | Common issues & solutions |
| `DEVELOPER_QUICKREF.md` | This file - quick reference |

---

## 🎓 Learning Path

1. **Start Here**: Read `QUICKSTART.md` (5 min)
2. **Understand Structure**: Read `PROJECT_GUIDE.md` (10 min)
3. **Deep Dive**: Read `ARCHITECTURE.md` (20 min)
4. **Explore Code**: Read `CODE_REFERENCE.md` (15 min)
5. **Hands-On**: Run application locally
6. **Debug**: Reference `TROUBLESHOOTING.md` as needed

---

## 🚀 Deployment Checklist

- [ ] Update `WORKSPACE_URL` and `SPACE_ID` for production
- [ ] Add environment variable configuration
- [ ] Run `npm run build` (frontend)
- [ ] Deploy frontend to CDN/hosting (dist folder)
- [ ] Deploy backend to production server
- [ ] Update API endpoint in frontend
- [ ] Test end-to-end flow
- [ ] Set up monitoring/logging
- [ ] Configure CORS for production domain

---

## 📞 Quick Help

**Backend won't start?**
→ Check port 8000 not in use: `lsof -i :8000`

**Frontend can't reach backend?**
→ Verify API_BASE in LightHouseConsole.tsx matches backend port

**Authentication failing?**
→ Verify workspace URL & space ID in server.py

**Query timeout?**
→ Increase POLL_TIMEOUT_SECONDS in config.py

**Token expired?**
→ Delete ~/.genie/token.json and re-login

---

**Project Status**: Active Development  
**Last Updated**: 2026-08-17  
**Contacts**: Review PROJECT_GUIDE.md for detailed docs
