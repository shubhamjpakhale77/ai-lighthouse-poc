# Detailed Code Files Reference

## Frontend Files

### `src/main.tsx` - Application Entry Point
**Purpose**: Bootstrap React application  
**Size**: ~5 lines  
**Key Code**:
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```
**What it does**:
- Imports React and ReactDOM
- Mounts App component to DOM element with id="root" (from index.html)
- Wraps app in StrictMode for development checks

---

### `src/App.tsx` - Root Component
**Purpose**: Render main application component  
**Size**: ~10 lines  
**Key Code**:
```typescript
import LightHouseConsole from './LightHouseConsole';

function App() {
  return <LightHouseConsole />;
}

export default App;
```
**What it does**:
- Simply wraps and exports the main LightHouseConsole component
- Acts as entry point for the entire UI

---

### `src/LightHouseConsole.tsx` - Main Application Component
**Purpose**: Core UI and business logic for the console  
**Size**: ~2000+ lines  
**Key Features**:

#### State Management
```typescript
const [activeTab, setActiveTab] = useState<NavigationTab>('workspace');
const [queryInput, setQueryInput] = useState('');
const [authLifecycle, setAuthLifecycle] = useState<AuthLifecycle>('UNAUTHENTICATED');
const [identity, setIdentity] = useState<UserIdentity>({...});
const [sessionExpiresInSeconds, setSessionExpiresInSeconds] = useState<number | null>(null);
const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([...]);
const [liveKpis, setLiveKpis] = useState({...});
const [businessFeed, setBusinessFeed] = useState<any[]>([]);
```

#### Key Functions
- `handleLogin()` - Initiates OAuth login by calling `POST /login`
- `handleAsk(question)` - Sends query to backend with `POST /ask`
- `handleLogout()` - Clears session by calling `POST /reset`
- `handleSelectSuggestedPrompt(prompt)` - Pre-fills query input
- `render()` - Returns complex JSX with:
  - Top navigation bar with user profile
  - Sidebar with tabs (Home, Workspace, Reports, etc.)
  - Main content area (dynamic based on activeTab)
  - Query input section
  - Business feed panel

#### API Endpoints Called
```
POST /login → Start OAuth
POST /ask → Send query to Genie
GET /profile → Get user info
POST /reset → Logout
```

---

### `src/GenieWorkspaceRedesign.tsx` - Workspace View
**Purpose**: Display conversation history and results  
**Size**: ~1500+ lines  
**Key Features**:

#### State Management
```typescript
const [genie_space_id, setGenieSpaceId] = useState<string | null>(null);
const [conversationId, setConversationId] = useState<string | null>(null);
const [messages, setMessages] = useState<Message[]>([]);
const [isLoading, setIsLoading] = useState(false);
const [currentResponse, setCurrentResponse] = useState<any>(null);
```

#### Responsibilities
- Display list of previous conversations
- Show messages in current conversation
- Render response data (tables, charts, text)
- Handle message submission
- Show loading states

#### Rendering Components
- Conversation list
- Message history
- Result visualization (using InteractiveDataTable)

---

### `src/components/InteractiveDataTable.tsx` - Data Table Component
**Purpose**: Render tabular data from API responses  
**Size**: ~500 lines  
**Key Features**:

#### Props
```typescript
interface InteractiveDataTableProps {
  data: Array<Record<string, any>>;        // Array of row objects
  columns: Array<{                         // Column definitions
    key: string;
    label: string;
    sortable?: boolean;
    width?: string;
  }>;
  onRowClick?: (row: any) => void;
  pageSize?: number;
}
```

#### Functionality
- Render data in table format
- Support sorting by column
- Pagination
- Row selection
- Data export

#### Example Usage
```typescript
<InteractiveDataTable
  data={tableData}
  columns={[
    { key: 'date', label: 'Date' },
    { key: 'sales', label: 'Sales (£)' },
    { key: 'units', label: 'Units Sold' }
  ]}
/>
```

---

### `src/table/parseTabularResponse.ts` - Response Parser
**Purpose**: Convert API responses into table format  
**Size**: ~100-150 lines  
**Key Function**:
```typescript
export function parseTabularResponse(apiResponse: any): {
  columns: Array<{ key: string; label: string }>;
  rows: Array<Record<string, any>>;
} {
  // Parse Databricks Genie query response
  // Extract column names and row data
  // Return structured format for InteractiveDataTable
}
```

**Input Format** (from Databricks Genie):
```json
{
  "sql_query": "SELECT date, sales, units FROM data",
  "columns": ["date", "sales", "units"],
  "rows": [
    ["2024-01-01", 5000, 100],
    ["2024-01-02", 5500, 110]
  ]
}
```

**Output Format**:
```typescript
{
  columns: [
    { key: "date", label: "Date" },
    { key: "sales", label: "Sales" },
    { key: "units", label: "Units" }
  ],
  rows: [
    { date: "2024-01-01", sales: 5000, units: 100 },
    { date: "2024-01-02", sales: 5500, units: 110 }
  ]
}
```

---

### `src/utils/numberFormatting.ts` - Number Utilities
**Purpose**: Format numbers for display  
**Size**: ~50-80 lines  
**Key Functions**:
```typescript
export function formatCurrency(value: number): string
  // £1234567 → "£1.23M"

export function formatPercentage(value: number, decimals?: number): string
  // 0.1234 → "12.34%"

export function formatNumber(value: number, decimals?: number): string
  // 1234567.89 → "1,234,567.89"

export function formatUnits(value: number): string
  // 1234567 → "1.23M units"
```

---

### `index.html` - HTML Template
**Purpose**: HTML shell that React mounts to  
**Size**: ~30 lines  
**Key Elements**:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Console</title>
  </head>
  <body>
    <div id="root"></div>  <!-- React mounts here -->
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## Backend Files

### `genie_client_project/server.py` - FastAPI Application
**Purpose**: Main backend server for API endpoints  
**Size**: ~500+ lines  
**Key Endpoints**:

#### `POST /login`
Initiates OAuth login flow
```python
@app.post("/login")
async def login():
    # 1. Generate PKCE pair
    # 2. Create OAuth authorization URL
    # 3. Start LocalCallbackServer on port 8020
    # 4. Return auth URL to frontend
    # 5. Frontend redirects user to Databricks
```

#### `GET /auth/callback`
Receives OAuth callback from Databricks
```python
@app.get("/auth/callback")
async def callback(code: str = Query(...)):
    # 1. Receive auth code from Databricks
    # 2. Exchange code for access_token
    # 3. Save token to ~/.genie/token.json
    # 4. Return user info extracted from JWT
    # 5. Redirect frontend to success page
```

#### `POST /ask`
Main endpoint for asking questions
```python
@app.post("/ask")
async def ask(request: AskRequest):
    # Input: { "question": "What are total sales?" }
    # 1. Ensure user is authenticated
    # 2. Create new conversation (or use existing)
    # 3. Send question to Databricks Genie
    # 4. Poll for response (max 120 seconds)
    # 5. Parse response attachments
    # 6. Return structured data to frontend
```

#### `GET /profile`
Returns authenticated user info
```python
@app.get("/profile")
async def get_profile():
    # 1. Decode JWT access token
    # 2. Extract user claims (name, email, etc.)
    # 3. Return: { "first_name": "...", "email": "...", "initials": "..." }
```

#### `POST /reset`
Clears user session
```python
@app.post("/reset")
async def reset():
    # 1. Clear GenieClient instance
    # 2. Clear cached tokens
    # 3. Delete ~/.genie/token.json
    # 4. Return success
```

---

### `genie_client_project/main.py` - Example Script
**Purpose**: Standalone example of using GenieClient  
**Size**: ~30 lines  
**Example**:
```python
from genie_client import GenieClient

client = GenieClient(
    workspace_url="https://adb-xxxxx.azuredatabricks.net",
    space_id="01f142060b501625ba27f6e32db67645",
)

try:
    client.login()
    # Fetch existing conversation
    payload = client.http_client.request("GET", f"/api/2.0/genie/spaces/{client.space_id}/conversations/{conversation_id}/messages")
    messages = payload.get("messages") or []
    
    # Extract last completed answer
    for message in reversed(messages):
        if message.get("status") == "COMPLETED":
            print(message)
            break
finally:
    client.close()
```

---

### `genie_client_project/genie_client/genie.py` - GenieClient Class
**Purpose**: Core client for Databricks Genie API  
**Size**: ~300 lines  
**Key Methods**:

#### `__init__(workspace_url, space_id)`
Constructor - initializes client
```python
def __init__(self, workspace_url: str, space_id: str) -> None:
    self.workspace_url = workspace_url.rstrip("/")
    self.space_id = space_id
    self.oauth_client = OAuthClient(self.workspace_url)
    self.token_store = TokenStore()
    self.token_data = self.token_store.load()
    self.http_client = HttpClient(self.workspace_url, token_data=self.token_data)
```

#### `login()`
Authenticate with Databricks
```python
def login(self) -> None:
    # 1. Check if token exists and not expired
    # 2. If expired, try refresh
    # 3. If refresh fails, do interactive OAuth
    # 4. Save token to TokenStore
```

#### `ask(question, conversation_id=None)`
Ask Genie a question
```python
def ask(self, question: str, conversation_id: Optional[str] = None) -> str:
    # 1. Create conversation if needed
    # 2. POST question to /api/2.0/genie/spaces/{space_id}/conversations/{id}/messages
    # 3. Poll message status until COMPLETED
    # 4. Return response text
```

#### `_poll_message(message_id, conversation_id)`
Poll for message completion
```python
def _poll_message(self, message_id: str, conversation_id: str) -> dict:
    # 1. Loop until timeout (120 seconds)
    # 2. Sleep 2 seconds between polls
    # 3. GET message status from Databricks
    # 4. If COMPLETED, return message
    # 5. If FAILED, raise error
    # 6. If timeout, raise ResponseTimeoutError
```

---

### `genie_client_project/genie_client/oauth.py` - OAuthClient Class
**Purpose**: OAuth 2.0 flow implementation  
**Size**: ~150 lines  
**Key Methods**:

#### `__init__(workspace_url)`
Initialize OAuth client
```python
def __init__(self, workspace_url: str) -> None:
    self.workspace_url = workspace_url.rstrip("/")
    self.authorization_url = f"{self.workspace_url}/oidc/v1/authorize"
    self.token_url = f"{self.workspace_url}/oidc/v1/token"
```

#### `authorize()`
Start OAuth authorization flow
```python
def authorize(self) -> TokenData:
    # 1. Generate PKCE pair (code_verifier, code_challenge)
    # 2. Create authorization URL with state
    # 3. Start LocalCallbackServer on port 8020
    # 4. Open browser to authorization URL
    # 5. Wait for callback with auth code
    # 6. Exchange code for access_token
    # 7. Return TokenData object
```

#### `refresh(refresh_token)`
Refresh expired access token
```python
def refresh(self, refresh_token: str) -> TokenData:
    # 1. POST to token_url with refresh_token
    # 2. Receive new access_token
    # 3. Return updated TokenData
```

**PKCE Flow**:
- Generate random `code_verifier` (128 chars)
- Create `code_challenge = SHA256(code_verifier)`
- Send auth request with code_challenge
- Receive auth code
- Exchange code with code_verifier

---

### `genie_client_project/genie_client/http_client.py` - HttpClient Class
**Purpose**: HTTP client for Databricks API requests  
**Size**: ~150 lines  
**Key Features**:

#### `request(method, path, json=None, query_params=None)`
Make authenticated HTTP request
```python
def request(self, method: str, path: str, json=None, query_params=None) -> dict:
    # 1. Add Bearer token to Authorization header
    # 2. Build URL: workspace_url + path
    # 3. Retry logic (max 5 attempts):
    #    a. Make request
    #    b. If 5xx error, retry with backoff
    #    c. If 4xx error, fail immediately
    # 4. Return parsed JSON response
    # 5. Handle timeouts and connection errors
```

#### Retry Mechanism
- Max retries: 5
- Backoff factor: 0.8
- Timeout: 30 seconds per request
- Exponential backoff: 0.8^attempt seconds

---

### `genie_client_project/genie_client/token_store.py` - TokenStore Class
**Purpose**: Token persistence  
**Size**: ~80 lines  
**Storage Location**: `~/.genie/token.json`  
**Key Methods**:

#### `save(token_data)`
Persist token to file
```python
def save(self, token_data: TokenData) -> None:
    # 1. Create ~/.genie directory if not exists
    # 2. Write token_data JSON to ~/.genie/token.json
    # 3. Set file permissions (600 for security)
```

#### `load()`
Load token from file
```python
def load(self) -> Optional[TokenData]:
    # 1. Check if ~/.genie/token.json exists
    # 2. Read JSON
    # 3. Return TokenData object or None
```

#### `clear()`
Delete stored token
```python
def clear(self) -> None:
    # 1. Remove ~/.genie/token.json
    # 2. Log action
```

---

### `genie_client_project/genie_client/callback_server.py` - LocalCallbackServer
**Purpose**: Receive OAuth callback  
**Size**: ~100 lines  
**Key Features**:

#### `__init__(host="localhost", port=8020)`
Create callback server
```python
def __init__(self, host: str = "localhost", port: int = 8020) -> None:
    self.host = host
    self.port = port
    self.server = None
    self.authorization_code = None
    self.error = None
```

#### `listen()`
Start server and wait for callback
```python
def listen(self, timeout: int = 120) -> str:
    # 1. Create HTTP server on localhost:8020
    # 2. Define route: /callback
    # 3. Start server in background thread
    # 4. Wait for callback (max 120 seconds)
    # 5. Extract auth code from callback URL
    # 6. Shut down server
    # 7. Return auth code
```

#### OAuth Callback Route
```python
GET /callback?code=xyz&state=abc

# Expected redirect from Databricks:
# http://localhost:8020/callback?code=eyJhbGciOi...&state=random_state
```

---

### `genie_client_project/genie_client/config.py` - Configuration
**Purpose**: Constants and configuration  
**Size**: ~15 lines  
**Key Constants**:
```python
REDIRECT_PORT = 8020                                  # OAuth callback port
REDIRECT_URI = f"http://localhost:{REDIRECT_PORT}"   # http://localhost:8020
CLIENT_ID = "databricks-cli"                          # OAuth client ID
AUTHORIZATION_ENDPOINT = "/oidc/v1/authorize"
TOKEN_ENDPOINT = "/oidc/v1/token"
USER_AGENT = "genie-client/1.0"
DEFAULT_SCOPES = "all-apis offline_access"
TOKEN_STORE_DIR = Path.home() / ".genie"
TOKEN_STORE_FILE = TOKEN_STORE_DIR / "token.json"
DEFAULT_HTTP_TIMEOUT = 30.0
MAX_RETRIES = 5
BACKOFF_FACTOR = 0.8
POLL_INTERVAL_SECONDS = 2.0
POLL_TIMEOUT_SECONDS = 120.0
```

---

### `genie_client_project/genie_client/models.py` - Pydantic Models
**Purpose**: Type-safe data models  
**Size**: ~100 lines  
**Key Models**:

#### `TokenData`
Represents OAuth token
```python
class TokenData(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    expires_in: int
    token_type: str = "Bearer"
    
    @property
    def is_expired(self) -> bool:
        # Return True if token expired
        
    @property
    def will_expire_soon(self) -> bool:
        # Return True if token expires within 5 minutes
```

#### `ConversationSummary`
Represents a Genie conversation
```python
class ConversationSummary(BaseModel):
    conversation_id: str
    title: str
    created_at: datetime
    updated_at: datetime
```

#### `MessageResponse`
Represents a message in conversation
```python
class MessageResponse(BaseModel):
    message_id: str
    content: str
    status: str  # "PENDING", "SUBMITTED", "COMPLETED", "FAILED"
    attachments: List[Dict[str, Any]]
```

---

### `genie_client_project/genie_client/exceptions.py` - Custom Exceptions
**Purpose**: Project-specific exceptions  
**Size**: ~30 lines  
**Exceptions**:
```python
class GenieClientError(Exception):
    """Base exception"""

class AuthError(GenieClientError):
    """Authentication failed"""

class TokenRefreshError(GenieClientError):
    """Token refresh failed"""

class ConversationError(GenieClientError):
    """Conversation operation failed"""

class GenieAPIError(GenieClientError):
    """Databricks API error"""

class ResponseTimeoutError(GenieClientError):
    """Response polling timed out"""
```

---

### `genie_client_project/genie_client/utils.py` - Utilities
**Purpose**: Helper functions  
**Size**: ~50 lines  
**Key Functions**:

#### `generate_pkce_pair()`
Generate PKCE code verifier and challenge
```python
def generate_pkce_pair() -> tuple[str, str]:
    # 1. Generate 128-char random code_verifier
    # 2. Create code_challenge = SHA256(code_verifier)
    # 3. Base64url encode challenge
    # 4. Return (verifier, challenge)
```

#### Other utilities
- Logging setup
- Error message formatting
- URL encoding/decoding

---

### Configuration Files

#### `package.json` - Node.js Dependencies
```json
{
  "scripts": {
    "dev": "vite",              // Start dev server
    "build": "tsc -b && vite build",  // Build production
    "lint": "oxlint",           // Run linter
    "preview": "vite preview"   // Preview build
  },
  "dependencies": {
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "echarts": "^6.1.0",        // Charts
    "lucide-react": "^1.30.0",  // Icons
    "tailwindcss": "^4.3.3"     // Styling
  }
}
```

#### `requirements.txt` - Python Dependencies
```
requests>=2.31.0           # HTTP library
requests-oauthlib>=1.3.1   # OAuth
pydantic>=2.9.0            # Data validation
pandas>=2.2.0              # Data processing
pytest>=8.4.0              # Testing
```

#### `vite.config.ts` - Vite Configuration
```typescript
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

#### `tsconfig.json` - TypeScript Configuration
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "strict": true
  }
}
```

---

## Summary Table

| File | Type | Purpose | Size |
|------|------|---------|------|
| `main.tsx` | React | Entry point | ~5 |
| `App.tsx` | React | Root component | ~10 |
| `LightHouseConsole.tsx` | React | Main UI & logic | 2000+ |
| `GenieWorkspaceRedesign.tsx` | React | Workspace view | 1500+ |
| `InteractiveDataTable.tsx` | React | Data table | ~500 |
| `parseTabularResponse.ts` | TS | Response parser | ~100 |
| `numberFormatting.ts` | TS | Number utils | ~50 |
| `server.py` | Python | FastAPI server | ~500 |
| `genie.py` | Python | Genie client | ~300 |
| `oauth.py` | Python | OAuth flow | ~150 |
| `http_client.py` | Python | HTTP client | ~150 |
| `token_store.py` | Python | Token storage | ~80 |
| `callback_server.py` | Python | OAuth callback | ~100 |
| `config.py` | Python | Configuration | ~15 |
| `models.py` | Python | Data models | ~100 |
| `exceptions.py` | Python | Exception classes | ~30 |
| `utils.py` | Python | Utilities | ~50 |

---

**Pro Tips**:
- Start with `LightHouseConsole.tsx` to understand UI flow
- Read `server.py` to understand backend routes
- Study `genie.py` to understand Genie API integration
- Review `oauth.py` for authentication flow
- Use `ARCHITECTURE.md` for complete flow diagrams
