/**
 * assistantRoutes.js
 * Express routes for the Smart Bulk Order Assistant API.
 *
 * POST /api/assistant/query  — process a natural-language bulk order request
 * GET  /api/assistant/status — return current assistant mode and capabilities
 * GET  /api/mcp/tools        — list all available Swiggy Food MCP tools (requires auth)
 */

import { Router } from 'express'
import { processAssistantQuery, getAssistantStatus } from '../assistant/assistantEngine.js'
import { listMcpTools } from '../mcp/swiggyMcpClient.js'

const router = Router()

// POST /api/assistant/query
router.post('/query', async (req, res) => {
  const { query, guestCount, lat, lng } = req.body

  if (!query || typeof query !== 'string' || query.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'query is required and must be a non-empty string',
    })
  }

  if (query.trim().length > 500) {
    return res.status(400).json({
      success: false,
      error: 'query must be 500 characters or less',
    })
  }

  // Validate guestCount if provided
  const parsedGuests = guestCount ? parseInt(guestCount, 10) : null
  if (parsedGuests !== null && (isNaN(parsedGuests) || parsedGuests < 10 || parsedGuests > 50)) {
    return res.status(400).json({
      success: false,
      error: 'guestCount must be between 10 and 50',
    })
  }

  const overrides = {}
  if (parsedGuests) overrides.guestCount = parsedGuests
  if (lat && lng)   { overrides.lat = Number(lat); overrides.lng = Number(lng) }

  try {
    const result = await processAssistantQuery(query.trim(), overrides)
    res.json({ success: true, data: result })
  } catch (err) {
    console.error('[AssistantRoute] Query failed:', err.message)

    if (err.code === 'NOT_AUTHENTICATED' || err.message === 'NOT_AUTHENTICATED') {
      return res.status(401).json({
        success: false,
        error: 'Swiggy account not connected',
        authUrl: '/auth/start',
      })
    }

    res.status(500).json({
      success: false,
      error: 'Assistant query failed',
      detail: err.message,
    })
  }
})

// GET /api/assistant/status
router.get('/status', (req, res) => {
  const status = getAssistantStatus()
  res.json({ success: true, data: status })
})

export default router
