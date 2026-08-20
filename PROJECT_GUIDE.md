# AI Console - Pepsico POC Genie DB MERN Project Guide

## 📋 Project Overview

**AI Console** is a full-stack web application that integrates with **Databricks Genie** to provide an AI-powered business intelligence interface. It combines:
- **Frontend**: React + TypeScript + Vite with Tailwind CSS
- **Backend**: Python FastAPI server with Databricks Genie client integration
- **Analytics**: Interactive data visualization with ECharts

### Use Case
This application allows users to query Databricks Genie (an AI SQL assistant) through a modern web UI to analyze sales, distribution, and business performance data in real-time.

---

## 🏗️ Project Structure

### Root Level Files
```
package.json          - Frontend Node.js dependencies and scripts
tsconfig.json         - TypeScript configuration for frontend
vite.config.ts        - Vite bundler configuration
tailwind.config.js    - Tailwind CSS configuration
requirements.txt      - Backend Python dependencies
```

### Frontend (`src/`)
```
src/
├── main.tsx              - React entry point
├── App.tsx               - Root component (renders LightHouseConsole)
├── LightHouseConsole.tsx       - Main console UI with authentication, navigation, and business logic
├── GenieWorkspaceRedesign.tsx - Workspace/conversation view component
├── App.css, index.css    - Global styles
├── components/
│   └── InteractiveDataTable.tsx - Reusable data table component
├── table/
│   └── parseTabularResponse.ts  - Utility to parse API responses into table format
└── utils/
    └── numberFormatting.ts      - Formatting utilities for display
```

### Backend (`genie_client_project/`)
```
genie_client_project/
├── main.py              - Example usage script
├── server.py            - FastAPI server (main backend entry point)
├── requirements.txt     - Python dependencies
└── genie_client/
    ├── genie.py         - Core GenieClient class (auth, conversations, queries)
    ├── oauth.py         - OAuth 2.0 Authorization Code Flow + PKCE implementation
    ├── token_store.py   - Token persistence (~/.genie/token.json)
    ├── http_client.py   - HTTP client for Databricks API requests
    ├── config.py        - Configuration constants (ports, OAuth endpoints, etc.)
    ├── models.py        - Pydantic models for type safety
    ├── exceptions.py    - Custom exception classes
    ├── callback_server.py - Local callback server for OAuth redirect
    ├── utils.py         - Helper functions (PKCE pair generation, etc.)
    └── __init__.py      - Package exports
```

---

## 🔐 Key Architecture Components

### 1. **Authentication Flow** (OAuth 2.0 PKCE)
- **GenieClient** (`genie_client.py`): Manages authentication lifecycle
- **OAuthClient** (`oauth.py`): Handles OAuth authorization requests
- **TokenStore** (`token_store.py`): Persists tokens in `~/.genie/token.json`
- **LocalCallbackServer** (`callback_server.py`): Receives OAuth callback on `localhost:8020`
- **Token Refresh**: Automatic refresh for expired tokens using refresh_token

### 2. **Frontend-Backend Communication**
- **API Base URL**: `http://localhost:8005` (FastAPI server)
- **CORS Enabled**: Frontend can make requests from any origin during development
- **REST Endpoints**: FastAPI handles authentication, queries, and responses

### 3. **Databricks Genie Integration**
- **Workspace URL**: `https://adb-1689367647984766.6.azuredatabricks.net`
- **Space ID**: `01f142060b501625ba27f6e32db67645`
- **API**: Uses Databricks `/api/2.0/genie/spaces/` endpoints
- **Features**:
  - Create conversations
  - Ask questions
  - Poll for responses
  - Fetch attachments (results, tables, charts)

### 4. **Data Visualization**
- **ECharts**: Chart rendering
- **InteractiveDataTable**: Custom React component for tabular data display
- **Parser**: `parseTabularResponse.ts` converts API responses to table format

---

## 💻 Frontend Details

### Main Component: `LightHouseConsole.tsx`
**Key Features**:
- **Navigation Tabs**: Home, Workspace, Decision Center, Insights Hub, Reports, etc.
- **Authentication States**: UNAUTHENTICATED → AUTHENTICATING → CONNECTING → CONNECTED
- **Query Input**: User query box with submit button
- **Business Feed**: Real-time KPIs and alerts
- **Suggested Prompts**: Pre-built questions for users
- **Responsive Design**: Mobile menu toggle, sidebar collapse on screens < 1200px

### State Management
```typescript
- activeTab: Current navigation tab
- queryInput: User's question input
- identity: Logged-in user details (name, email, initials)
- authLifecycle: Authentication status
- sessionExpiresInSeconds: Session timeout countdown
- suggestedPrompts: Array of example questions
- liveKpis: Real-time business metrics
- businessFeed: Recent alerts and notifications
```

### UI Components
- **Sidebar Navigation**: Collapsible left sidebar with menu items
- **Top Bar**: Logo, query input, user profile, session timer
- **Main Content Area**: Dynamic content based on activeTab
- **Theme**: Modern design using Tailwind CSS + Lucide icons

---

## 🐍 Backend Details

### FastAPI Server (`server.py`)

**Key Endpoints**:
1. **`POST /login`** - Initiates OAuth login flow
2. **`GET /auth/callback`** - Receives OAuth callback
3. **`GET /profile`** - Returns authenticated user's identity
4. **`POST /ask`** - Submits a question to Genie (creates/uses conversation)
5. **`GET /health`** - Server health check
6. **`POST /reset`** - Clears session

**Request/Response Models**:
```python
class AskRequest(BaseModel):
    question: str
    conversation_id: Optional[str] = None
    create_new_conversation: Optional[bool] = False
    agent_mode: Optional[bool] = False
    drill_deeper: Optional[bool] = False
```

### GenieClient Class

**Key Methods**:
- `login()` - Authenticate with Databricks OAuth
- `ask(question, conversation_id)` - Ask a question and get response
- `get_message_by_id()` - Fetch specific conversation message
- `get_attachment_data()` - Retrieve attached data (tables, charts)
- `close()` - Cleanup resources

**Token Management**:
- Persists tokens in `~/.genie/token.json`
- Auto-refreshes expired tokens
- Handles token expiration gracefully

---

## 📦 Dependencies

### Frontend (`package.json`)
```json
{
  "react": "^19.2.8",
  "react-dom": "^19.2.8",
  "echarts": "^6.1.0",
  "echarts-for-react": "^3.0.6",
  "lucide-react": "^1.30.0",  // Icons
  "tailwindcss": "^4.3.3",     // Styling
  "@tailwindcss/vite": "^4.3.3"
}
```

### Backend (`requirements.txt`)
```
requests>=2.31.0              // HTTP library
requests-oauthlib>=1.3.1      // OAuth support
pydantic>=2.9.0               // Data validation
pandas>=2.2.0                 // Data processing
pytest>=8.4.0                 // Testing
```

---

## 🚀 How to Run Locally

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.12+ (for backend)
- **Databricks Account** with Genie enabled
- A modern web browser

### Step 1: Configure Backend

1. **Navigate to backend directory**:
   ```bash
   cd genie_client_project
   ```

2. **Update Databricks credentials in `server.py`**:
   ```python
   # Lines 41-42 in server.py
   WORKSPACE_URL = "https://your-databricks-workspace.azuredatabricks.net"
   SPACE_ID = "your-genie-space-id"
   ```
   
   ⚠️ **Important**: Ensure your Databricks workspace URL and Genie Space ID are correct

3. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the FastAPI backend server**:
   ```bash
   python server.py
   ```
   
   Expected output:
   ```
   INFO:     Uvicorn running on http://127.0.0.1:8005 (Press CTRL+C to quit)
   ```

### Step 2: Configure & Run Frontend

1. **Navigate to frontend directory** (root folder):
   ```bash
   cd ..  # Back to root
   ```

2. **Install Node dependencies**:
   ```bash
   npm install
   ```

3. **Start the Vite dev server**:
   ```bash
   npm run dev
   ```
   
   Expected output:
   ```
   VITE v8.2.0  ready in 123 ms

   ➜  Local:   http://localhost:5173/
   ➜  Press q to stop the server
   ```

4. **Open your browser**:
   ```
   http://localhost:5173/
   ```

### Step 3: Authenticate

1. Click **Login** or **Connect** button
2. You'll be redirected to Databricks OAuth
3. A local callback server (port 8020) receives the auth code
4. Tokens are stored in `~/.genie/token.json`
5. Application automatically handles token refresh

---

## 🔧 Configuration & Environment Variables

### Critical Configurations

**Backend Configuration** (`genie_client_project/genie_client/config.py`):
```python
REDIRECT_PORT = 8020              # OAuth callback port
REDIRECT_URI = "http://localhost:8020"
CLIENT_ID = "databricks-cli"      # Databricks OAuth client
DEFAULT_SCOPES = "all-apis offline_access"
TOKEN_STORE_DIR = Path.home() / ".genie"
```

**Frontend API Endpoint** (`src/LightHouseConsole.tsx`, line 50):
```typescript
const API_BASE = 'http://localhost:8005';
```

**Vite Configuration** (`vite.config.ts`):
```typescript
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### Token Storage
- **Location**: `~/.genie/token.json`
- **Contents**: Access token, refresh token, expiration time
- **Auto-managed**: No manual setup needed

---

## 📊 Typical User Flow

```
1. User opens http://localhost:5173/
   ↓
2. Frontend (React) loads LightHouseConsole component
   ↓
3. User clicks "Connect" → Frontend calls POST /login
   ↓
4. Backend starts OAuth flow, opens browser to Databricks
   ↓
5. User authenticates in browser
   ↓
6. Databricks redirects to http://localhost:8020/callback
   ↓
7. Token stored in ~/.genie/token.json
   ↓
8. User sees authenticated state with profile info
   ↓
9. User enters query → POST /ask with question
   ↓
10. Backend sends to Databricks Genie API
    ↓
11. Backend polls for response
    ↓
12. Response sent back to frontend
    ↓
13. Frontend displays results in table/chart
```

---

## 🧪 Testing

### Run Python Tests
```bash
cd genie_client_project
pytest tests/test_genie_client.py -v
```

### Example Usage Script (`main.py`)
```bash
cd genie_client_project
python main.py
```

---

## 🔍 Key Files to Understand

| File | Purpose |
|------|---------|
| `src/LightHouseConsole.tsx` | Main UI logic, navigation, state management |
| `genie_client_project/server.py` | FastAPI routes and request handling |
| `genie_client_project/genie_client/genie.py` | Core Genie client (auth, queries) |
| `genie_client_project/genie_client/oauth.py` | OAuth 2.0 flow implementation |
| `src/GenieWorkspaceRedesign.tsx` | Conversation/workspace UI |
| `src/components/InteractiveDataTable.tsx` | Data table component |

---

## 📝 Build & Deployment

### Build Frontend
```bash
npm run build
```
Creates `dist/` folder with optimized production build

### TypeScript Check
```bash
npm run build  # Includes tsc -b check
```

### Linting
```bash
npm run lint
```
Uses Oxlint for code quality checks

---

## 🐛 Troubleshooting

### Frontend can't reach backend
- **Issue**: `http://localhost:8005` returns 404
- **Solution**: Ensure backend is running: `python genie_client_project/server.py`

### OAuth callback not received
- **Issue**: Port 8020 in use
- **Solution**: Check `lsof -i :8020` and kill process, or change `REDIRECT_PORT` in config

### Token expired
- **Issue**: "Session expired" error
- **Solution**: Application auto-refreshes. Clear `~/.genie/token.json` and re-login if stuck

### Databricks credentials invalid
- **Issue**: API returns 401/403
- **Solution**: Verify workspace URL and space ID in `server.py` match your Databricks account

### Module not found (Python)
- **Issue**: `ModuleNotFoundError: No module named 'genie_client'`
- **Solution**: Ensure working directory is correct: `cd genie_client_project && python server.py`

---

## 📚 Additional Resources

- **Databricks Genie API**: https://docs.databricks.com/genie/
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **React Docs**: https://react.dev/
- **Vite Docs**: https://vitejs.dev/
- **Tailwind CSS**: https://tailwindcss.com/

---

## 🎯 Next Steps

1. **Customize Databricks Credentials**: Update workspace URL and space ID
2. **Test Authentication**: Run the application and verify login works
3. **Explore Queries**: Test with suggested prompts
4. **Extend Features**: Add new report types or customize UI
5. **Deploy**: Build and deploy frontend to CDN, backend to production server

---

**Last Updated**: 2026-08-17
**Project Type**: Full-Stack React + Python FastAPI
**Status**: Development/POC
