# Swiggy Bulk Orders — Backend Server

Node.js Express backend for the Smart Bulk Order Assistant.

## What this does

- Manages Swiggy MCP OAuth 2.1 + PKCE authentication
- Maintains a Swiggy Food MCP session using the official `@modelcontextprotocol/sdk`
- Powers the Smart Bulk Order Assistant (LLM-powered or rule-based fallback)
- Exposes shared API routes for the React frontend and teammates

## Setup

```bash
cd server
npm install
# Edit .env — add your OPENAI_API_KEY to enable the LLM assistant
npm run dev
```

Server starts at `http://localhost:3001`.

## Configuration (server/.env)

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | Optional | Enables LLM-powered assistant. Without it, runs rule-based mode. Get one at [platform.openai.com](https://platform.openai.com/api-keys) |
| `SWIGGY_ACCESS_TOKEN` | Auto-set | Populated after OAuth. Do not set manually. |
| `SWIGGY_REFRESH_TOKEN` | Auto-set | Same as above. |
| `OAUTH_REDIRECT_URI` | Default ok | `http://localhost:3001/auth/callback` |
| `PORT` | Default ok | 3001 |
| `FRONTEND_URL` | Default ok | `http://localhost:5173` |

## Connecting your Swiggy account

1. Make sure the backend is running (`npm run dev`)
2. Open `http://localhost:3001/auth/start` in a browser
3. Sign in with your Swiggy phone number + OTP
4. You'll be redirected back to the app with `?auth=success`

Tokens are saved in `server/.env.local` and loaded on restart. No re-auth needed unless the 30-day session expires.

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/auth/start` | Initiate Swiggy OAuth (opens browser) |
| GET | `/auth/callback` | OAuth redirect target (automatic) |
| GET | `/auth/status` | Check if Swiggy is connected |
| POST | `/api/assistant/query` | Smart Bulk Order Assistant query |
| GET | `/api/assistant/status` | Current assistant mode |
| GET | `/api/mcp/tools` | List available Swiggy MCP tools |
| POST | `/api/mcp/search-restaurants` | Direct search_restaurants call |
| POST | `/api/mcp/restaurant-menu` | Direct get_restaurant_menu call |
| POST | `/api/mcp/search-menu` | Direct search_menu call |

## Assistant query example

```bash
curl -X POST http://localhost:3001/api/assistant/query \
  -H "Content-Type: application/json" \
  -d '{"query": "biryani for 25 people near Jubilee Hills", "guestCount": 25}'
```

## Assistant modes

| Mode | Condition | Behaviour |
|---|---|---|
| `llm+live-mcp` | OpenAI key ✓, Swiggy auth ✓ | Full LLM orchestration with live restaurant data |
| `llm+sample` | OpenAI key ✓, Swiggy auth ✗ | LLM summarises sample data |
| `rule-based+live-mcp` | OpenAI key ✗, Swiggy auth ✓ | Keyword extraction + live MCP calls |
| `rule-based+sample` | Both absent | Keyword extraction + sample restaurant data |

## Running with the frontend

The Vite dev server proxies `/api` and `/auth` to this backend.
Start both:

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
npm run dev        # from project root
```
