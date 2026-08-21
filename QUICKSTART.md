# Quick Start: Local Setup & Run Guide

## ⚡ 5-Minute Setup

### Terminal 1: Start Backend (FastAPI Server)
```bash
# Navigate to backend folder
cd genie_client_project

# Install dependencies
pip install -r requirements.txt

# UPDATE CREDENTIALS FIRST! ⚠️
# Edit server.py, lines 41-42:
#   WORKSPACE_URL = "your-workspace-url"
#   SPACE_ID = "your-space-id"

# Start server on port 8005
python server.py
```

**Expected Output**:
```
INFO:     Uvicorn running on http://127.0.0.1:8005 (Press CTRL+C to quit)
```

---

### Terminal 2: Start Frontend (React + Vite)
```bash
# Navigate to root folder
cd ..

# Install dependencies
npm install

# Start dev server on port 5173/ 5174 based on port availability
npm run dev
```

**Expected Output**:
```
VITE v8.2.0  ready in 123 ms
➜  Local:   http://localhost:5173/
```

---

## 🌐 Access Application

Open browser: **http://localhost:5173/**

Click **Connect** → Login with Databricks → Query Genie

---

## 📱 What You Get

✅ Frontend React UI on `localhost:5173`  
✅ Backend API on `localhost:8005`  
✅ OAuth callback on `localhost:8020`  
✅ Tokens stored in `~/.genie/token.json`  

---

## 🔧 Key Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend (Vite) | 5173 | http://localhost:5173 |
| Backend (FastAPI) | 8005 | http://localhost:8005 |
| OAuth Callback | 8020 | http://localhost:8020 |

---

## 🛑 Stop Services

**Ctrl + C** in both terminals

---

## ✅ Verify Setup

### Test Backend
```bash
curl http://localhost:8005/health
# Should return: {"status": "ok"}
```

### Test Frontend
Visit http://localhost:5173 → Should load the UI

### Test Authentication
Click Connect → Should redirect to Databricks login

---

## 🚨 Common Issues

| Problem | Solution |
|---------|----------|
| Port 8005 in use | Kill process: `lsof -i :8005 \| grep LISTEN \| awk '{print $2}' \| xargs kill -9` |
| Module not found | Verify pip installed: `pip list \| grep pydantic` |
| CORS error | Backend CORS is enabled, ensure API_BASE = 'http://localhost:8005' in frontend |
| OAuth fails | Check WORKSPACE_URL and SPACE_ID in server.py |
| 401 Auth error | Clear tokens: `rm ~/.genie/token.json` and re-login |

---

## 📋 Project Scripts

### Frontend
```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run linter
```

### Backend
```bash
python server.py              # Run FastAPI server
python main.py                # Run example usage
pytest tests/test_genie_client.py  # Run tests
```

---

## 🔑 Required Credentials

Before starting, ensure you have:
1. Databricks workspace URL (e.g., `https://adb-xxxxx.azuredatabricks.net`)
2. Genie Space ID (e.g., `01f142060b501625ba27f6e32db67645`)
3. Access to the Genie space in Databricks

---

**Ready to start?** Begin with Terminal 1 (Backend), then Terminal 2 (Frontend)!
