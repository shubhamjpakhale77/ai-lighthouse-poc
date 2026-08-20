# Troubleshooting Guide

## Common Issues & Solutions

### 🔴 Issue 1: Backend Won't Start - "Port 8005 Already in Use"

**Error Message**:
```
ERROR:     Application startup failed. Address already in use
```

**Causes**:
- Another FastAPI server is running on port 8005
- Previous server didn't shut down cleanly

**Solutions**:

**Option A: Kill the existing process**

Windows (PowerShell):
```powershell
# Find process on port 8005
Get-NetTCPConnection -LocalPort 8005 | Select-Object OwnerModule, OwnerPid

# Kill the process (replace PID with actual process ID)
Stop-Process -Id <PID> -Force
```

Mac/Linux:
```bash
# Find and kill process
lsof -i :8005 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**Option B: Use a different port**

Modify `genie_client_project/server.py`:
```python
# Change from default 8005
if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)  # Use 8001 instead
```

Then update frontend API endpoint in `src/LightHouseConsole.tsx`:
```typescript
const API_BASE = 'http://localhost:8001';  // Match new port
```

---

### 🔴 Issue 2: Frontend Can't Reach Backend - CORS Error

**Error Message** (in browser console):
```
Access to XMLHttpRequest at 'http://localhost:8005/login' from origin 
'http://localhost:5173' has been blocked by CORS policy
```

**Causes**:
- Backend server not running
- Port 8005 is wrong
- CORS middleware not configured

**Solutions**:

**Step 1: Verify backend is running**
```bash
# In terminal where backend is running, should show:
# INFO:     Uvicorn running on http://127.0.0.1:8005
```

**Step 2: Verify API endpoint in frontend**
```typescript
// src/LightHouseConsole.tsx, line 50
const API_BASE = 'http://localhost:8005';  // Should match backend port
```

**Step 3: Test connectivity**
```bash
# From terminal, test if backend is responsive
curl http://localhost:8005/health
# Should return: {"status": "ok"}
```

**Step 4: Check CORS configuration in server.py**
```python
# Verify CORS middleware is enabled (lines 35-41 in server.py)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

### 🔴 Issue 3: OAuth Callback Not Received - Port 8020 Error

**Error Message**:
```
Traceback: Address already in use: ('127.0.0.1', 8020)
```

**Causes**:
- Port 8020 is already in use
- Previous callback server didn't shut down

**Solutions**:

**Option A: Kill the existing process on port 8020**

Windows:
```powershell
Get-NetTCPConnection -LocalPort 8020 | Select-Object OwnerPid
Stop-Process -Id <PID> -Force
```

Mac/Linux:
```bash
lsof -i :8020 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**Option B: Change the callback port**

In `genie_client_project/genie_client/config.py`:
```python
REDIRECT_PORT = 8021  # Change from 8020 to 8021
REDIRECT_URI = f"http://localhost:{REDIRECT_PORT}"
```

⚠️ **Note**: This requires updating your Databricks OAuth configuration to use the new callback URL.

---

### 🔴 Issue 4: "ModuleNotFoundError: No module named 'genie_client'"

**Error Message**:
```
ModuleNotFoundError: No module named 'genie_client'
```

**Causes**:
- Working directory is wrong
- Python path not configured correctly
- Module not installed

**Solutions**:

**Option A: Change working directory**
```bash
# WRONG - running from root
cd c:\Tiger CodeBase\Pepsico_Poc_Genie_DB_MERN\AI Console
python server.py  # ❌ FAILS

# CORRECT - run from genie_client_project
cd c:\Tiger CodeBase\Pepsico_Poc_Genie_DB_MERN\AI Console\genie_client_project
python server.py  # ✅ WORKS

# OR from root, specify full module path
python -m genie_client_project.server
```

**Option B: Verify installation**
```bash
cd genie_client_project
pip list | grep -i genie
pip install -r requirements.txt  # Reinstall if missing
```

**Option C: Check Python path**
```bash
# Verify genie_client package is in correct location
cd genie_client_project
python -c "import sys; print(sys.path)"
# Should show current directory or genie_client_project path
```

---

### 🔴 Issue 5: "401 Unauthorized" or "403 Forbidden" from Databricks

**Error Message** (in backend logs):
```
ERROR: HTTPError: 401 Client Error: Unauthorized for url: 
https://adb-xxxxx.azuredatabricks.net/api/2.0/genie/spaces/...
```

**Causes**:
- Wrong Databricks workspace URL
- Wrong Genie Space ID
- Access token expired or invalid
- No permission to access Genie space

**Solutions**:

**Step 1: Verify Databricks credentials**
```python
# In server.py, lines 41-42
WORKSPACE_URL = "https://adb-1689367647984766.6.azuredatabricks.net"  # Verify this
SPACE_ID = "01f142060b501625ba27f6e32db67645"  # Verify this
```

**Step 2: Get correct credentials from Databricks**
1. Log in to Databricks workspace
2. Click your workspace URL from browser: `https://adb-XXXXX.azuredatabricks.net`
3. Copy the full URL
4. Go to Genie space → Check URL for Space ID
5. Update `server.py` with correct values

**Step 3: Clear and regenerate token**
```bash
# Delete cached token
rm ~/.genie/token.json

# Or on Windows
del %USERPROFILE%\.genie\token.json

# Restart backend and re-authenticate
python server.py
```

**Step 4: Check permissions**
- Ensure your Databricks account has access to Genie
- Ensure you're part of the correct workspace
- Ensure you have permissions to the Genie space

---

### 🔴 Issue 6: "Session Expired" Error After Logging In

**Error Message**:
```
AuthError: Authentication required
Session Expired
```

**Causes**:
- Access token expired (valid for ~1 hour)
- Token refresh failed
- ~/.genie/token.json is corrupted

**Solutions**:

**Step 1: Auto-refresh should handle this**
- Application automatically refreshes tokens before they expire
- If error persists, try re-authenticating

**Step 2: Clear token and re-authenticate**
```bash
# Delete token file
rm ~/.genie/token.json

# Or Windows
del %USERPROFILE%\.genie\token.json

# Go back to frontend and click "Connect" again
```

**Step 3: Check token refresh settings**
```python
# In genie_client/genie.py, around line 30
def login(self) -> None:
    if self.token_data and self.token_data.will_expire_soon:
        # Should automatically refresh here
        self.login()
```

**Step 4: Verify refresh token is saved**
```bash
# Check token file exists and has refresh_token
cat ~/.genie/token.json | grep refresh_token

# Should show: "refresh_token": "..."
```

---

### 🔴 Issue 7: Query Takes Too Long / "Response Timeout"

**Error Message**:
```
ResponseTimeoutError: Polling timed out after 120 seconds
```

**Causes**:
- Databricks is processing complex query
- Network connectivity issue
- Timeout is too short

**Solutions**:

**Option A: Increase polling timeout**
```python
# In genie_client_project/genie_client/config.py
POLL_TIMEOUT_SECONDS = 180.0  # Increase from 120 to 180 seconds
```

**Option B: Check Databricks status**
- Go to Databricks workspace
- Verify workspace is responsive
- Check if Genie is experiencing issues

**Option C: Simplify the query**
- Complex queries take longer to execute
- Start with simple questions: "What is total sales?"
- Build complexity gradually

**Option D: Check network**
```bash
# Test connectivity to Databricks
ping adb-xxxxx.azuredatabricks.net

# Test API endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://adb-xxxxx.azuredatabricks.net/api/2.0/genie/spaces/SPACE_ID/conversations

# Should return conversation list, not 403/401
```

---

### 🔴 Issue 8: "npm: command not found" or "node: command not found"

**Error Message**:
```
'npm' is not recognized as an internal or external command
'node' is not recognized as an internal or external command
```

**Causes**:
- Node.js not installed
- Node.js not in PATH
- Wrong terminal/shell

**Solutions**:

**Step 1: Check if Node.js is installed**
```bash
node --version
npm --version

# Should output version numbers, e.g., v18.12.0
```

**Step 2: Install Node.js**
- Download from https://nodejs.org/ (LTS version recommended)
- Run installer
- Restart terminal
- Verify: `node --version`

**Step 3: Update npm**
```bash
npm install -g npm@latest
```

**Step 4: Check PATH**
```bash
# Windows - verify Node.js is in PATH
echo %PATH%

# Mac/Linux
echo $PATH

# Should include node installation directory
```

---

### 🔴 Issue 9: "python: command not found" or version mismatch

**Error Message**:
```
'python' is not recognized as an internal or external command
python version 3.11.0 < 3.12.0 (required)
```

**Causes**:
- Python not installed
- Python 3.12+ required but older version installed
- Python not in PATH

**Solutions**:

**Step 1: Check Python version**
```bash
python --version
python3 --version

# Should show Python 3.12+ or later
```

**Step 2: Install or upgrade Python**
- Download from https://www.python.org/downloads/
- Select Python 3.12 or later
- On installation, check "Add Python to PATH"
- Verify: `python --version`

**Step 3: Use specific Python version**
```bash
# If python3.12 is installed
python3.12 -m venv venv
source venv/bin/activate  # Mac/Linux
# or
venv\Scripts\activate  # Windows

# Install requirements
pip install -r requirements.txt

# Run server
python server.py
```

---

### 🔴 Issue 10: "The file is locked by another process" when running on Windows

**Error Message**:
```
PermissionError: [Errno 13] Permission denied: 'C:\...\node_modules\...'
```

**Causes**:
- Antivirus software blocking file access
- File explorer holding file lock
- Another VS Code instance using files

**Solutions**:

**Option A: Close competing processes**
```powershell
# Close all Node processes
Get-Process node | Stop-Process -Force

# Close VS Code and reopen
```

**Option B: Disable antivirus temporarily**
- Disable antivirus real-time protection
- Run `npm install`
- Re-enable antivirus

**Option C: Use different directory**
- Move project to a location not monitored by antivirus
- Example: `C:\Development\` instead of `C:\OneDrive\...`

---

### 🟡 Issue 11: API Returns Empty Results

**Symptom**:
- Query executes but returns no data
- Table shows empty rows

**Causes**:
- Query is valid but dataset has no matching records
- Response parsing failed
- Genie returned unexpected format

**Solutions**:

**Step 1: Check Databricks directly**
1. Log in to Databricks
2. Run the same query manually in Notebook
3. Verify data exists

**Step 2: Check response format**
```python
# Add logging in server.py
import json
logger.info(f"Raw response: {json.dumps(payload, indent=2)}")
```

**Step 3: Check parseTabularResponse logic**
```typescript
// In parseTabularResponse.ts, add logging
console.log("Parsed data:", { columns, rows });
```

**Step 4: Use simpler query**
- Try: "Show me all data" or "List all records"
- Verify Genie can return any results

---

### 🟡 Issue 12: Slow Performance / High CPU Usage

**Symptom**:
- UI is sluggish
- Fan runs constantly
- Browser getting hot

**Causes**:
- Large dataset rendering (1000+ rows)
- Excessive re-renders in React
- Long polling without delay

**Solutions**:

**Frontend Optimization**:
```typescript
// Use React.memo to prevent unnecessary re-renders
const MemoizedDataTable = React.memo(InteractiveDataTable);

// Add pagination to limit displayed rows
<InteractiveDataTable pageSize={50} {...props} />
```

**Backend Optimization**:
```python
# Limit query results
# Request only necessary columns from Genie
# Add result size limits

# Increase polling interval
POLL_INTERVAL_SECONDS = 3.0  # From 2.0
```

**Data Optimization**:
```typescript
// Filter large datasets before rendering
const displayData = data.slice(0, 1000);

// Use virtualization for large lists
import { FixedSizeList } from 'react-window';
```

---

### 🟢 Verification Checklist

Before claiming "setup complete", verify:

✅ Backend running: `curl http://localhost:8005/health`
✅ Frontend running: `http://localhost:5173` loads
✅ Can click "Connect" button
✅ Browser redirects to Databricks login
✅ After login, shows user profile
✅ Can enter a query
✅ Query returns results
✅ Results display in table/chart
✅ Token saved: `ls ~/.genie/token.json`
✅ Can logout and re-login

---

### 📞 Getting Help

If issue not resolved:

1. **Check logs**:
   - Frontend: Browser DevTools (F12) → Console
   - Backend: Terminal where `python server.py` is running

2. **Collect debug info**:
   ```bash
   # Frontend versions
   npm list react react-dom
   
   # Python versions
   python --version
   pip list
   
   # Network test
   curl -v http://localhost:8005/health
   ```

3. **Common fixes**:
   - Restart both frontend and backend
   - Clear browser cache (Ctrl+Shift+Delete)
   - Delete node_modules and run `npm install` again
   - Create fresh Python virtual environment

4. **Check documentation**:
   - [Databricks Genie API Docs](https://docs.databricks.com/genie/)
   - [FastAPI Docs](https://fastapi.tiangolo.com/)
   - [React Docs](https://react.dev/)

---

**Last Updated**: 2026-08-17
