/**
 * mcpRoutes.js
 * Direct MCP tool access routes — for testing and future teammate integrations.
 *
 * GET  /api/mcp/tools               — list available tools (requires Swiggy auth)
 * POST /api/mcp/search-restaurants  — call search_restaurants directly
 * POST /api/mcp/restaurant-menu     — call get_restaurant_menu directly
 * POST /api/mcp/search-menu         — call search_menu directly
 *
 * These routes are intentionally read-only. No cart or order tools are exposed.
 */

import { Router } from 'express'
import { listMcpTools, searchRestaurants, getRestaurantMenu, searchMenu, getAddresses, getDefaultAddressId } from '../mcp/swiggyMcpClient.js'

const router = Router()

// GET /api/mcp/get-addresses — returns the user's saved delivery addresses
// The frontend uses these to pick an addressId for menu calls
router.get('/get-addresses', async (req, res) => {
  const { lat, lng } = req.query
  try {
    const data = await getAddresses(lat && lng ? { lat: Number(lat), lng: Number(lng) } : {})
    res.json({ success: true, data })
  } catch (err) {
    res.status(err.code === 'NOT_AUTHENTICATED' ? 401 : 500).json({ success: false, error: err.message })
  }
})

// GET /api/mcp/tools
router.get('/tools', async (req, res) => {
  try {
    const tools = await listMcpTools()
    res.json({
      success: true,
      data: {
        count: tools.length,
        tools: tools.map(t => ({
          name:        t.name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      },
    })
  } catch (err) {
    if (err.code === 'NOT_AUTHENTICATED' || err.message === 'NOT_AUTHENTICATED') {
      return res.status(401).json({
        success: false,
        error: 'Swiggy account not connected. Visit http://localhost:3001/auth/start to authenticate.',
        authUrl: '/auth/start',
      })
    }
    res.status(500).json({ success: false, error: err.message })
  }
})

// POST /api/mcp/search-restaurants
router.post('/search-restaurants', async (req, res) => {
  const { query, lat, lng, offset } = req.body
  if (!query || lat == null || lng == null) {
    return res.status(400).json({ success: false, error: 'query, lat and lng are required' })
  }
  try {
    const data = await searchRestaurants(query, { lat: Number(lat), lng: Number(lng) }, offset ?? 0)
    res.json({ success: true, data })
  } catch (err) {
    res.status(err.code === 'NOT_AUTHENTICATED' ? 401 : 500).json({ success: false, error: err.message })
  }
})

// POST /api/mcp/restaurant-menu
router.post('/restaurant-menu', async (req, res) => {
  const { restaurantId, lat, lng, addressId, page } = req.body
  if (!restaurantId) {
    return res.status(400).json({ success: false, error: 'restaurantId is required' })
  }
  try {
    // Prefer an explicit addressId; if not provided, resolve from location or use default
    let resolvedAddressId = addressId
    if (!resolvedAddressId) {
      const opts = (lat != null && lng != null) ? { lat: Number(lat), lng: Number(lng) } : {}
      resolvedAddressId = await getDefaultAddressId(opts)
    }
    const data = await getRestaurantMenu(restaurantId, resolvedAddressId, page ?? 1)
    res.json({ success: true, data })
  } catch (err) {
    res.status(err.code === 'NOT_AUTHENTICATED' ? 401 : 500).json({ success: false, error: err.message })
  }
})

// POST /api/mcp/search-menu
router.post('/search-menu', async (req, res) => {
  const { query, lat, lng, restaurantId, vegFilter } = req.body
  if (!query || lat == null || lng == null) {
    return res.status(400).json({ success: false, error: 'query, lat and lng are required' })
  }
  try {
    const data = await searchMenu(query, { lat: Number(lat), lng: Number(lng) }, restaurantId ?? null, vegFilter ?? 0)
    res.json({ success: true, data })
  } catch (err) {
    res.status(err.code === 'NOT_AUTHENTICATED' ? 401 : 500).json({ success: false, error: err.message })
  }
})

export default router
