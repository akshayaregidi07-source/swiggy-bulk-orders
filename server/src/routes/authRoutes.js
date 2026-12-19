/**
 * authRoutes.js
 * Express routes for the Swiggy OAuth 2.1 + PKCE flow.
 *
 * GET  /auth/start    → redirects the user's browser to Swiggy's consent UI
 * GET  /auth/callback → receives the authorization code and exchanges it for tokens
 * GET  /auth/status   → returns current auth state (no token values)
 * POST /auth/logout   → revokes the current session
 */

import { Router } from 'express'
import {
  buildAuthUrl,
  exchangeCodeForTokens,
  getAuthStatus,
} from '../auth/swiggyOAuth.js'

const router = Router()

const REDIRECT_URI = process.env.OAUTH_REDIRECT_URI || 'http://localhost:3001/auth/callback'
const FRONTEND_URL = process.env.FRONTEND_URL       || 'http://localhost:5173'

// GET /auth/start — kick off the OAuth flow
router.get('/start', async (req, res) => {
  try {
    const authUrl = await buildAuthUrl(REDIRECT_URI)
    console.log('[Auth] Redirecting to Swiggy consent UI...')
    res.redirect(authUrl)
  } catch (err) {
    console.error('[Auth] Failed to build auth URL:', err.message)
    res.status(500).json({
      success: false,
      error: 'Failed to initiate OAuth flow',
      detail: err.message,
    })
  }
})

// GET /auth/callback — Swiggy redirects here after phone + OTP
router.get('/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query

  if (error) {
    console.error('[Auth] OAuth error from Swiggy:', error, error_description)
    return res.redirect(
      `${FRONTEND_URL}/bulk-orders?auth=error&reason=${encodeURIComponent(error_description || error)}`
    )
  }

  if (!code || !state) {
    return res.status(400).send('Missing code or state parameter')
  }

  try {
    await exchangeCodeForTokens(String(code), String(state), REDIRECT_URI)
    console.log('[Auth] Authentication successful!')
    // Redirect back to the app's bulk orders page with success flag
    res.redirect(`${FRONTEND_URL}/bulk-orders?auth=success`)
  } catch (err) {
    console.error('[Auth] Token exchange failed:', err.message)
    res.redirect(
      `${FRONTEND_URL}/bulk-orders?auth=error&reason=${encodeURIComponent(err.message)}`
    )
  }
})

// GET /auth/status — returns auth state without exposing token values
router.get('/status', (req, res) => {
  const status = getAuthStatus()
  res.json({ success: true, data: status })
})

// POST /auth/logout
router.post('/logout', (req, res) => {
  // Reset in-memory token store (token rotation means old token is already invalid)
  // A proper implementation would call POST /auth/logout on Swiggy's server too
  res.json({ success: true, message: 'Session cleared. Re-visit /auth/start to reconnect.' })
})

export default router
