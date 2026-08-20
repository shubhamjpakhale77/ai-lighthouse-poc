# Code Architecture & Flow Explanation

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER'S BROWSER                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React App (Vite Dev Server - localhost:5173)           │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  LightHouseConsole.tsx (Main Component)                 │  │   │
│  │  │  - Navigation tabs, query input, auth states      │  │   │
│  │  │  - Fetch from API_BASE='http://localhost:8000'    │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  GenieWorkspaceRedesign.tsx (Workspace View)      │  │   │
│  │  │  - Display conversations and results              │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  InteractiveDataTable.tsx (Data Visualization)    │  │   │
│  │  │  - Render table and chart data                    │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────────────┘
                 │ HTTP Requests
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│              FASTAPI BACKEND (localhost:8000)                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  server.py (FastAPI Application)                        │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  Routes:                                           │  │   │
│  │  │  - POST /login → OAuth flow                       │  │   │
│  │  │  - GET /auth/callback → OAuth callback           │  │   │
│  │  │  - POST /ask → Ask Genie question                │  │   │
│  │  │  - GET /profile → User info                      │  │   │
│  │  │  - POST /reset → Clear session                   │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  genie_client/ (Python Package)                         │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  genie.py → GenieClient                           │  │   │
│  │  │  - ask(question) → creates/uses conversation      │  │   │
│  │  │  - polls for response from Databricks             │  │   │
│  │  │  - returns structured data                        │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  oauth.py → OAuthClient                           │  │   │
│  │  │  - manage OAuth 2.0 flow with PKCE                │  │   │
│  │  │  - get authorization code                         │  │   │
│  │  │  - exchange for access token                      │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  http_client.py → HttpClient                      │  │   │
│  │  │  - make authenticated HTTP requests               │  │   │
│  │  │  - handle retries & backoff                       │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  token_store.py → TokenStore                      │  │   │
│  │  │  - persist tokens to ~/.genie/token.json          │  │   │
│  │  │  - load on startup                                │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  callback_server.py → LocalCallbackServer         │  │   │
│  │  │  - listen on localhost:8020 for OAuth redirect    │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────────────┘
                 │ HTTPS Requests
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│       DATABRICKS CLOUD (adb-xxxxx.azuredatabricks.net)         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  OAuth Provider                                          │   │
│  │  - /oidc/v1/authorize                                   │   │
│  │  - /oidc/v1/token                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Genie API                                               │   │
│  │  - /api/2.0/genie/spaces/{space_id}/conversations       │   │
│  │  - /api/2.0/genie/spaces/{space_id}/conversations/{id}  │   │
│  │  - ... /messages, /attachments                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  User File Storage                                       │   │
│  │  - ~/.genie/token.json (persisted access/refresh token) │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Authentication Flow (OAuth 2.0 with PKCE)

### Sequence Diagram

```
┌────────────┐                ┌──────────┐                ┌────────────────┐
│  Browser   │                │ FastAPI  │                │  Databricks    │
│   (React)  │                │ Backend  │                │  OAuth Server  │
└────────────┘                └──────────┘                └────────────────┘
      │                             │                            │
      │ 1. User clicks "Connect"    │                            │
      │────────────────────────────→│                            │
      │                             │                            │
      │ 2. POST /login              │                            │
      │                             │ 3. Generate PKCE pair     │
      │                             │ 4. Create auth URL        │
      │                             │                            │
      │ 5. Redirect to OAuth        │                            │
      │←────────────────────────────│                            │
      │                             │                            │
      │ 6. Browser → Databricks OAuth URL                        │
      │────────────────────────────────────────────────────────→ │
      │                             │                            │
      │                             │ 7. User authenticates     │
      │                             │←───────────────────────────│
      │                             │                            │
      │ 8. OAuth redirect to localhost:8020/callback            │
      │←────────────────────────────────────────────────────────│
      │                             │                            │
      │ 9. LocalCallbackServer captures auth code               │
      │────────┐                    │                            │
      │        │ extracts code      │                            │
      │        └───────────────────→│                            │
      │                             │                            │
      │                             │ 10. POST /oidc/v1/token   │
      │                             │────────────────────────────→
      │                             │  (code + code_challenge)   │
      │                             │                            │
      │                             │ 11. Return access_token   │
      │                             │←────────────────────────────
      │                             │                            │
      │ 12. Save token to ~/.genie/token.json                   │
      │                             │                            │
      │ 13. Auth complete, show profile                         │
      │←────────────────────────────│                            │
      │                             │                            │

Next Request with Access Token:
      │                             │                            │
      │ 14. POST /ask + access_token│                            │
      │────────────────────────────→│                            │
      │                             │ 15. Use token in request   │
      │                             │────────────────────────────→
      │                             │                            │
      │                             │ 16. Call Genie API        │
      │                             │────────────────────────────→
      │                             │                            │
      │                             │ 17. Response              │
      │                             │←────────────────────────────
      │                             │                            │
      │ 18. Return result to frontend                           │
      │←────────────────────────────│                            │
      │                             │                            │
```

---

## 💬 Query Processing Flow

### Step-by-Step Execution

```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: User Enters Query                                      │
└─────────────────────────────────────────────────────────────────┘

Frontend (LightHouseConsole.tsx):
  1. User types question in query input box
  2. User clicks "Send" button
  3. Frontend makes POST /ask request:
     {
       "question": "What is total sales this month?",
       "conversation_id": null,
       "create_new_conversation": true
     }

┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: Backend Receives Request                               │
└─────────────────────────────────────────────────────────────────┘

Backend (server.py /ask endpoint):
  1. Receive AskRequest
  2. Check authentication (access_token)
  3. If create_new_conversation=true:
     - Call GenieClient._create_conversation()
     - Creates new conversation in Databricks Genie
     - Returns conversation_id
  4. Call GenieClient.ask(question, conversation_id)

┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: GenieClient Sends Query                                │
└─────────────────────────────────────────────────────────────────┘

genie.py GenieClient.ask():
  1. Ensure authenticated (refresh token if expired)
  2. Build API request:
     POST /api/2.0/genie/spaces/{space_id}/conversations/{conv_id}/messages
     {
       "content": "What is total sales this month?",
       "attachment_type": "QUERY"
     }
  3. Send to Databricks via HttpClient.request()
  4. Receive message_id in response
  5. Return message_id to caller

┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: Backend Polls for Response                             │
└─────────────────────────────────────────────────────────────────┘

server.py (continuing /ask endpoint):
  1. Start polling loop (every 2 seconds):
     GET /api/2.0/genie/spaces/{space_id}/conversations/{conv_id}/messages/{msg_id}
  
  2. Check message status:
     - If status = "PENDING" or "SUBMITTED" → keep polling
     - If status = "COMPLETED" → proceed to step 5
     - If status = "FAILED" → return error to frontend
  
  3. Poll timeout: 120 seconds (configurable)

┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: Extract Response Data                                  │
└─────────────────────────────────────────────────────────────────┘

server.py (response processing):
  1. Message status = "COMPLETED"
  2. Extract attachments (data, charts, etc.)
  3. Parse attachment types:
     - TEXT: Display as text
     - QUERY_RESULT: Parse as table (sql_query, rows, columns)
     - CHART: Return chart config
     - FILE: Return file reference
  
  4. Format response:
     {
       "status": "COMPLETED",
       "conversation_id": "...",
       "message_id": "...",
       "attachments": [
         {
           "type": "QUERY_RESULT",
           "data": {
             "columns": ["Date", "Sales", "Units"],
             "rows": [[...], [...], ...]
           }
         }
       ]
     }

┌─────────────────────────────────────────────────────────────────┐
│  STEP 6: Frontend Renders Response                              │
└─────────────────────────────────────────────────────────────────┘

Frontend (LightHouseConsole.tsx):
  1. Receive response from /ask
  2. Update state with response
  3. For each attachment:
     - If QUERY_RESULT → pass to InteractiveDataTable
     - If CHART → render with ECharts
     - If TEXT → display as message
  4. Display in main content area
  5. Add to conversation history
```

---

## 📁 File Dependency Graph

```
FRONTEND ENTRY POINT:
  main.tsx
    ↓
  App.tsx
    ↓
  LightHouseConsole.tsx (Main Logic)
    ├── imports: GenieWorkspaceRedesign.tsx
    ├── imports: InteractiveDataTable.tsx
    ├── imports: lucide-react (icons)
    └── API calls to: http://localhost:8000


BACKEND ENTRY POINT:
  server.py
    ├── imports: genie_client.GenieClient
    ├── imports: genie_client.config (WORKSPACE_URL, SPACE_ID, etc.)
    ├── imports: genie_client.oauth.OAuthClient
    └── routes:
        ├── POST /login
        │   └── calls: OAuthClient.authorize()
        │       └── LocalCallbackServer.listen()
        ├── POST /ask
        │   └── calls: GenieClient.ask()
        │       ├── calls: GenieClient.ensure_authenticated()
        │       ├── calls: HttpClient.request()
        │       └── polls until response complete
        └── GET /profile
            └── returns: user identity from JWT token


GENIE CLIENT PACKAGE:
  genie_client/__init__.py
    ├── exports: GenieClient
    ├── exports: OAuthClient
    └── exports: TokenStore

  genie.py → GenieClient
    ├── imports: OAuthClient (oauth.py)
    ├── imports: HttpClient (http_client.py)
    ├── imports: TokenStore (token_store.py)
    └── methods:
        ├── login()
        ├── ask()
        ├── get_message_by_id()
        └── get_attachment_data()

  oauth.py → OAuthClient
    ├── imports: LocalCallbackServer (callback_server.py)
    ├── imports: requests_oauthlib
    └── methods:
        ├── authorize()
        └── refresh()

  http_client.py → HttpClient
    ├── imports: requests
    └── methods:
        └── request() [with retries & auth]

  token_store.py → TokenStore
    └── methods:
        ├── save()
        ├── load()
        └── clear()

  callback_server.py → LocalCallbackServer
    ├── creates HTTP server on localhost:8020
    └── listens for OAuth redirect
```

---

## 🔑 Key Classes & Methods

### Frontend: `LightHouseConsole` Component
```typescript
State:
  - activeTab: current navigation section
  - queryInput: user's question
  - authLifecycle: auth status
  - identity: logged-in user info
  - sessionExpiresInSeconds: timer

Methods:
  - handleLogin() → POST /login
  - handleAsk() → POST /ask
  - handleLogout() → POST /reset
  - handleSelectSuggestedPrompt() → populate query input
```

### Backend: `FastAPI App` (server.py)
```python
Routes:
  @app.post("/login")
    → start OAuth flow
  
  @app.get("/auth/callback")
    → receive OAuth callback
  
  @app.post("/ask")
    → ask Genie question & poll response
  
  @app.get("/profile")
    → return user identity
  
  @app.post("/reset")
    → clear session
```

### Backend: `GenieClient` (genie.py)
```python
Constructor:
  GenieClient(workspace_url, space_id)

Methods:
  - login() → authenticate with Databricks
  - ask(question, conversation_id) → ask Genie
  - get_message_by_id(conv_id, msg_id) → fetch message
  - get_attachment_data(attachment_id) → get data
  - close() → cleanup
```

### Backend: `OAuthClient` (oauth.py)
```python
Methods:
  - authorize() → start OAuth flow, get token
  - refresh(refresh_token) → refresh expired token
```

---

## 💾 Data Flow: Token Lifecycle

```
Initial Login:
  1. User clicks "Connect"
  2. OAuthClient.authorize()
  3. User authenticates at Databricks
  4. LocalCallbackServer receives auth code
  5. Exchange code for access_token + refresh_token
  6. TokenStore.save() → ~/.genie/token.json
     {
       "access_token": "...",
       "refresh_token": "...",
       "expires_in": 3600,
       "token_type": "Bearer"
     }

Subsequent Requests:
  1. HttpClient checks token expiration
  2. If token.is_expired:
     - Call OAuthClient.refresh(refresh_token)
     - Get new access_token
     - Update TokenStore
  3. Use access_token in Authorization header:
     Authorization: Bearer <access_token>

Token Refresh:
  1. GenieClient._refresh_if_needed()
  2. If expired, OAuthClient.refresh()
  3. POST /oidc/v1/token with refresh_token
  4. Receive new access_token
  5. Update token_store.json
  6. Continue with request
```

---

## 🎯 Error Handling

```
Frontend Error Handling:
  - Try/catch on API calls
  - Display error message in UI
  - Retry with exponential backoff
  - Offer re-authentication on 401

Backend Error Handling:
  - AuthError: Authentication required
  - TokenRefreshError: Token refresh failed
  - ConversationError: Cannot create conversation
  - GenieAPIError: API request failed
  - ResponseTimeoutError: Polling timeout

Databricks API Error Handling:
  - Retry mechanism: 5 retries with 0.8x backoff
  - Timeout: 30 seconds per request
  - Logging at each failure point
```

---

## 📊 Example: Complete User Interaction

```
Timeline:
  T=0s:   User loads http://localhost:5173/
  T=1s:   React renders LightHouseConsole
  T=2s:   User sees login button
  T=3s:   User clicks "Connect"
  T=4s:   Frontend POST /login
  T=5s:   Backend creates OAuth URL
  T=6s:   Browser redirects to Databricks
  T=7s:   User enters Databricks password
  T=8s:   Databricks redirects to localhost:8020
  T=9s:   Backend receives auth code
  T=10s:  Backend exchanges for access token
  T=11s:  Token saved to ~/.genie/token.json
  T=12s:  Frontend shows authenticated state
  T=13s:  User types "What are total sales?"
  T=14s:  User clicks "Send"
  T=15s:  Frontend POST /ask
  T=16s:  Backend creates conversation
  T=17s:  Backend sends question to Genie
  T=18s:  Backend starts polling
  T=19s:  Databricks Genie processes query
  T=25s:  Response ready (COMPLETED)
  T=26s:  Backend parses response
  T=27s:  Frontend receives response
  T=28s:  Frontend displays table/chart
```

---

This architecture ensures:
✅ Secure OAuth 2.0 authentication  
✅ Automatic token refresh  
✅ Async query processing  
✅ Real-time UI updates  
✅ Error recovery  
✅ Scalable component design
