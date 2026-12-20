/**
 * server/src/index.js
 * Swiggy Bulk Orders — Backend Server
 *
 * Responsibilities:
 *   - Serves the Swiggy OAuth callback
 *   - Maintains a Swiggy Food MCP session
 *   - Hosts the Smart Bulk Order Assistant API
 *   - Exposes read-only MCP tool routes for teammate integrations
 *
 * Start: cd server && npm run dev
 * Default port: 3001
 */

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { loadPersistedTokens, getAuthStatus } from './auth/swiggyOAuth.js'
import authRoutes from './routes/authRoutes.js'
import assistantRoutes from './routes/assistantRoutes.js'
import mcpRoutes from './routes/mcpRoutes.js'

const app  = express()
const PORT = process.env.PORT || 3001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: [FRONTEND_URL, 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ─── Load persisted tokens (if any) on startup ───────────────────────────────
loadPersistedTokens()

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/auth',          authRoutes)
app.use('/api/assistant', assistantRoutes)
app.use('/api/mcp',       mcpRoutes)

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  const authStatus = getAuthStatus()
  res.json({
    status:    'ok',
    service:   'swiggy-bulk-orders-backend',
    timestamp: new Date().toISOString(),
    config: {
      openaiConfigured:    !!process.env.OPENAI_API_KEY,
      swiggyAuthConfigured: authStatus.authenticated,
      swiggyTokenExpiresIn: authStatus.expiresIn ?? null,
      redirectUri: process.env.OAUTH_REDIRECT_URI || 'http://localhost:3001/auth/callback',
    },
  })
})

// ─── Root ─────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    service: 'Swiggy Bulk Orders — Backend API',
    version: '1.0.0',
    endpoints: {
      health:            'GET  /health',
      authStart:         'GET  /auth/start      — initiate Swiggy OAuth (opens browser)',
      authCallback:      'GET  /auth/callback   — OAuth redirect target (auto)',
      authStatus:        'GET  /auth/status     — check if Swiggy is connected',
      assistantQuery:    'POST /api/assistant/query  — bulk order assistant',
      assistantStatus:   'GET  /api/assistant/status — assistant mode',
      mcpTools:          'GET  /api/mcp/tools        — list MCP tools (requires auth)',
      mcpSearchRest:     'POST /api/mcp/search-restaurants',
      mcpMenu:           'POST /api/mcp/restaurant-menu',
      mcpSearchMenu:     'POST /api/mcp/search-menu',
    },
  })
})

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.path}` })
})

// ─── Error handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err)
  res.status(500).json({ success: false, error: 'Internal server error' })
})

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Swiggy Bulk Orders backend running on http://localhost:${PORT}`)
  console.log(`   Health:    http://localhost:${PORT}/health`)
  console.log(`   Auth:      http://localhost:${PORT}/auth/start`)
  console.log(`   Assistant: POST http://localhost:${PORT}/api/assistant/query\n`)

  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  OPENAI_API_KEY not set — running in rule-based fallback mode.')
    console.warn('   Set it in server/.env to enable the LLM-powered assistant.\n')
  }

  const authStatus = getAuthStatus()
  if (!authStatus.authenticated) {
    console.warn('⚠️  Swiggy not authenticated — running on sample data.')
    console.warn(`   Visit http://localhost:${PORT}/auth/start to connect your Swiggy account.\n`)
  } else {
    console.log(`✅ Swiggy authenticated — live MCP data available. Token expires in ${Math.round(authStatus.expiresIn / 3600)}h.\n`)
  }
})
