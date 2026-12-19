/**
 * swiggyOAuth.js
 * Implements the Swiggy MCP OAuth 2.1 + PKCE flow.
 *
 * Flow summary (from https://mcp.swiggy.com/builders/docs/start/authenticate/):
 *   1. Generate PKCE verifier + challenge (S256)
 *   2. Dynamic Client Registration at POST /auth/register
 *   3. Redirect user to GET /auth/authorize (phone + OTP in browser)
 *   4. Receive ?code at the redirect_uri callback
 *   5. Exchange code for tokens at POST /auth/token
 *   6. Attach Bearer token to every MCP call
 *   7. Refresh proactively before the 5-day access_token expires
 *
 * Token lifecycle:
 *   - Access token: 5 days
 *   - Refresh token: 30 days (sliding)
 *   - Authorization code: 120 seconds, single-use
 */

import crypto from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ENV_LOCAL = path.resolve(__dirname, '../../.env.local')

const SWIGGY_BASE = 'https://mcp.swiggy.com'

// ─── In-memory token store ────────────────────────────────────────────────────
const tokenStore = {
  clientId: null,
  clientSecret: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: null,          // Unix ms
  codeVerifier: null,       // PKCE verifier, lives only until token exchange
  csrfState: null,          // random state for CSRF check
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateCodeVerifier() {
  return crypto.randomBytes(32).toString('base64url')
}

function generateCodeChallenge(verifier) {
  return crypto.createHash('sha256').update(verifier).digest('base64url')
}

function generateState() {
  return crypto.randomBytes(16).toString('hex')
}

/** Persist tokens to .env.local so a server restart doesn't require re-auth. */
function persistTokens() {
  const lines = [
    `SWIGGY_ACCESS_TOKEN=${tokenStore.accessToken || ''}`,
    `SWIGGY_REFRESH_TOKEN=${tokenStore.refreshToken || ''}`,
    `SWIGGY_TOKEN_EXPIRES_AT=${tokenStore.expiresAt || ''}`,
  ]
  try {
    writeFileSync(ENV_LOCAL, lines.join('\n') + '\n', 'utf8')
  } catch {
    // Non-fatal — dev convenience only
  }
}

/** Load tokens from .env.local on startup. */
export function loadPersistedTokens() {
  if (!existsSync(ENV_LOCAL)) return
  try {
    const raw = readFileSync(ENV_LOCAL, 'utf8')
    for (const line of raw.split('\n')) {
      const [key, ...rest] = line.split('=')
      const value = rest.join('=').trim()
      if (!value) continue
      if (key === 'SWIGGY_ACCESS_TOKEN')   tokenStore.accessToken  = value
      if (key === 'SWIGGY_REFRESH_TOKEN')  tokenStore.refreshToken = value
      if (key === 'SWIGGY_TOKEN_EXPIRES_AT') tokenStore.expiresAt = Number(value)
    }
    if (tokenStore.accessToken) {
      console.log('[OAuth] Loaded persisted Swiggy tokens from .env.local')
    }
  } catch {
    // Ignore corrupt file
  }
}

// ─── Dynamic Client Registration ─────────────────────────────────────────────
/**
 * RFC 7591 — registers this client with Swiggy and returns clientId.
 * Swiggy MCP supports DCR; most MCP clients call this automatically.
 * We call it once per server start if we don't have a clientId.
 */
async function registerClient(redirectUri) {
  const res = await fetch(`${SWIGGY_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: 'swiggy-bulk-orders-dev',
      redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',   // public client (PKCE)
    }),
  })
  if (!res.ok) {
    throw new Error(`DCR failed: ${res.status} ${await res.text()}`)
  }
  const data = await res.json()
  tokenStore.clientId = data.client_id
  tokenStore.clientSecret = data.client_secret || null
  console.log('[OAuth] Registered client:', tokenStore.clientId)
  return tokenStore.clientId
}

// ─── Step 1 + 2: build /authorize URL ────────────────────────────────────────
export async function buildAuthUrl(redirectUri) {
  if (!tokenStore.clientId) {
    await registerClient(redirectUri)
  }
  const verifier  = generateCodeVerifier()
  const challenge = generateCodeChallenge(verifier)
  const state     = generateState()

  tokenStore.codeVerifier = verifier
  tokenStore.csrfState    = state

  const params = new URLSearchParams({
    response_type:         'code',
    client_id:             tokenStore.clientId,
    redirect_uri:          redirectUri,
    code_challenge:        challenge,
    code_challenge_method: 'S256',
    state,
    scope:                 'mcp:tools',
  })
  return `${SWIGGY_BASE}/auth/authorize?${params.toString()}`
}

// ─── Step 3: exchange code for tokens ────────────────────────────────────────
export async function exchangeCodeForTokens(code, state, redirectUri) {
  // CSRF check
  if (state !== tokenStore.csrfState) {
    throw new Error('OAuth state mismatch — possible CSRF attack')
  }

  const res = await fetch(`${SWIGGY_BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type:    'authorization_code',
      code,
      code_verifier: tokenStore.codeVerifier,
      redirect_uri:  redirectUri,
      client_id:     tokenStore.clientId,
    }),
  })

  if (!res.ok) {
    throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`)
  }

  const data = await res.json()
  tokenStore.accessToken  = data.access_token
  tokenStore.refreshToken = data.refresh_token
  tokenStore.expiresAt    = Date.now() + data.expires_in * 1000
  tokenStore.codeVerifier = null    // consumed
  tokenStore.csrfState    = null

  persistTokens()
  console.log('[OAuth] Tokens obtained. Access token expires in', data.expires_in, 'seconds.')
  return tokenStore.accessToken
}

// ─── Token refresh ────────────────────────────────────────────────────────────
async function refreshAccessToken() {
  if (!tokenStore.refreshToken) {
    throw new Error('No refresh token available — re-authorization required')
  }

  const res = await fetch(`${SWIGGY_BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type:    'refresh_token',
      refresh_token: tokenStore.refreshToken,
    }),
  })

  if (!res.ok) {
    // Treat as expired — caller should trigger re-auth
    throw new Error(`Token refresh failed: ${res.status} ${await res.text()}`)
  }

  const data = await res.json()
  tokenStore.accessToken  = data.access_token
  tokenStore.refreshToken = data.refresh_token || tokenStore.refreshToken
  tokenStore.expiresAt    = Date.now() + data.expires_in * 1000

  persistTokens()
  console.log('[OAuth] Tokens refreshed successfully.')
  return tokenStore.accessToken
}

// ─── Public: get a valid access token ────────────────────────────────────────
/**
 * Returns a valid access token, refreshing automatically if ≤ 60s remain.
 * Throws if no session exists (caller should redirect to /auth/start).
 */
export async function getValidAccessToken() {
  if (!tokenStore.accessToken) {
    throw new Error('NOT_AUTHENTICATED')
  }

  const sixtySecondsFromNow = Date.now() + 60_000
  if (tokenStore.expiresAt && tokenStore.expiresAt <= sixtySecondsFromNow) {
    console.log('[OAuth] Access token near expiry — refreshing...')
    await refreshAccessToken()
  }

  return tokenStore.accessToken
}

export function getAuthStatus() {
  if (!tokenStore.accessToken) {
    return { authenticated: false, reason: 'No access token' }
  }
  const expiresIn = tokenStore.expiresAt
    ? Math.max(0, Math.floor((tokenStore.expiresAt - Date.now()) / 1000))
    : null
  return {
    authenticated: true,
    expiresIn,
    expiresAt: tokenStore.expiresAt ? new Date(tokenStore.expiresAt).toISOString() : null,
  }
}
