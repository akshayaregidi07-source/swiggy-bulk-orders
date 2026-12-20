/**
 * swiggyMcpClient.js
 * Manages the Swiggy Food MCP session using the official MCP TypeScript SDK.
 *
 * Uses StreamableHTTPClientTransport (the current transport for Swiggy MCP).
 * The client is lazy-initialized on the first tool call and re-created after
 * token refreshes or disconnections.
 *
 * Only read-only Discover tools are used in this integration:
 *   - search_restaurants
 *   - get_restaurant_menu
 *   - search_menu
 *
 * Cart mutation, payment and order tools are intentionally not called.
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { getValidAccessToken } from '../auth/swiggyOAuth.js'

const SWIGGY_FOOD_MCP_URL = 'https://mcp.swiggy.com/food'

// ─── Client state ─────────────────────────────────────────────────────────────
let mcpClient = null
let isConnected = false

// ─── Build a fresh client + transport ────────────────────────────────────────
async function createClient() {
  const token = await getValidAccessToken()

  const transport = new StreamableHTTPClientTransport(
    new URL(SWIGGY_FOOD_MCP_URL),
    {
      requestInit: {
        headers: { Authorization: `Bearer ${token}` },
      },
    }
  )

  const client = new Client(
    { name: 'swiggy-bulk-orders-assistant', version: '1.0.0' },
    { capabilities: { tools: {} } }
  )

  await client.connect(transport)
  console.log('[MCP] Connected to Swiggy Food MCP server.')
  return client
}

// ─── Lazy connect ─────────────────────────────────────────────────────────────
async function getClient() {
  if (!mcpClient || !isConnected) {
    mcpClient = await createClient()
    isConnected = true
  }
  return mcpClient
}

// ─── Reset (called after token refresh or on disconnect) ─────────────────────
function resetClient() {
  mcpClient = null
  isConnected = false
}

// ─── Generic tool caller with 401 retry ──────────────────────────────────────
/**
 * Calls a Swiggy MCP tool and returns the structured data payload.
 * On a 401, re-creates the client once with a fresh token and retries.
 */
export async function callMcpTool(toolName, args) {
  let client
  try {
    client = await getClient()
  } catch (err) {
    if (err.message === 'NOT_AUTHENTICATED') {
      throw { code: 'NOT_AUTHENTICATED', message: 'Swiggy account not connected. Please authenticate first.' }
    }
    throw err
  }

  async function execute(c) {
    const result = await c.callTool({ name: toolName, arguments: args })

    // MCP tool errors are surfaced as isError: true (not HTTP errors)
    if (result.isError) {
      const msg =
        result.content?.[0]?.text ||
        'MCP tool returned an error'
      throw new Error(`MCP tool error (${toolName}): ${msg}`)
    }

    // Per Swiggy docs: read structured payload from structuredContent;
    // fall back to parsing the JSON envelope in content[0].text
    if (result.structuredContent && Object.keys(result.structuredContent).length > 0) {
      const sc = result.structuredContent
      // Swiggy wraps in { success, data }
      if (sc.success === false) {
        throw new Error(sc.error?.message || `Tool ${toolName} returned success:false`)
      }
      return sc.data ?? sc
    }

    // Fallback: parse the text content block
    const textBlock = result.content?.find(b => b.type === 'text')
    if (textBlock?.text) {
      try {
        const parsed = JSON.parse(textBlock.text)
        if (parsed.success === false) {
          throw new Error(parsed.error?.message || `Tool ${toolName} failed`)
        }
        return parsed.data ?? parsed
      } catch (parseErr) {
        // Not JSON — return as-is for the LLM to process
        return { _rawText: textBlock.text }
      }
    }

    return null
  }

  try {
    return await execute(client)
  } catch (err) {
    // On 401, rebuild client with fresh token and retry once
    const is401 = err?.status === 401 || err?.code === -32001 || String(err?.message).includes('401')
    if (is401) {
      console.warn('[MCP] 401 received — rebuilding client with fresh token...')
      resetClient()
      const freshClient = await getClient()
      return await execute(freshClient)
    }
    throw err
  }
}

// ─── Discover available tools ─────────────────────────────────────────────────
export async function listMcpTools() {
  const client = await getClient()
  const { tools } = await client.listTools()
  return tools
}

// ─── Convenience wrappers for the read-only Discover tools ───────────────────

/**
 * Get user's saved delivery addresses.
 * Returns the first/default addressId that can be used for menu calls.
 * @param {Object} [opts] — optional { lat, lng } to bias address ranking
 */
export async function getAddresses(opts = {}) {
  const args = {}
  if (opts.lat != null) args.latitude  = opts.lat
  if (opts.lng != null) args.longitude = opts.lng
  return callMcpTool('get_addresses', args)
}

/**
 * Convenience: return the best addressId for a given location.
 * Falls back to the first address if no location is given.
 * @param {Object} [location] — { lat, lng }
 * @returns {Promise<string>} addressId
 */
export async function getDefaultAddressId(location) {
  const data = await getAddresses(location || {})
  // Use the ranked default from the resolution block, or just the first address
  const defaultId = data?.resolution?.defaultAddressId
  if (defaultId) return defaultId
  const addresses = data?.addresses || []
  if (addresses.length === 0) {
    throw new Error('No saved delivery addresses found. Add an address in Swiggy first.')
  }
  return addresses[0].id
}

/**
 * Search restaurants by cuisine / name query and location.
 * @param {string} query  — e.g. "biryani"
 * @param {Object} location — { lat, lng } coordinates
 * @param {number} [offset]
 */
export async function searchRestaurants(query, location, offset = 0) {
  return callMcpTool('search_restaurants', {
    query,
    latitude:  location.lat,
    longitude: location.lng,
    offset,
  })
}

/**
 * Retrieve a restaurant's menu by restaurantId and addressId.
 * The Swiggy MCP requires a saved address ID (not lat/lng) for menu calls.
 * @param {string} restaurantId
 * @param {string} addressId   — from getDefaultAddressId() or /api/mcp/get-addresses
 * @param {number} [page]
 */
export async function getRestaurantMenu(restaurantId, addressId, page = 1) {
  return callMcpTool('get_restaurant_menu', {
    restaurantId,
    addressId,
    page,
  })
}

/**
 * Search for specific dishes across all restaurants or within one restaurant.
 * @param {string} query        — e.g. "paneer butter masala"
 * @param {Object} location     — { lat, lng }
 * @param {string} [restaurantId] — scope to one restaurant if provided
 * @param {number} [vegFilter]  — 1 = veg only, 0 = all
 */
export async function searchMenu(query, location, restaurantId = null, vegFilter = 0) {
  const args = {
    query,
    latitude:  location.lat,
    longitude: location.lng,
    vegFilter,
  }
  if (restaurantId) args.restaurantIdOfAddedItem = restaurantId
  return callMcpTool('search_menu', args)
}

export { resetClient }
