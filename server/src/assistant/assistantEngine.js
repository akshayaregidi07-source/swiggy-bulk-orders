/**
 * assistantEngine.js
 * The core Smart Bulk Order Assistant.
 *
 * Mode A — LLM-powered (when OPENAI_API_KEY is set):
 *   Uses GPT-4o to interpret the user's query, extract intent and
 *   orchestrate Swiggy Food MCP tool calls.
 *
 * Mode B — Rule-based fallback (when no API key is configured, or when
 *   Swiggy MCP is unavailable):
 *   Uses queryParser.js to extract intent and either calls MCP tools
 *   directly or returns sample data.
 *
 * Both modes return the same response shape so the React frontend
 * is unaware of which mode is active.
 */

import OpenAI from 'openai'
import { parseQuery } from './queryParser.js'
import { getSampleFallback } from './sampleDataFallback.js'
import { searchRestaurants, getRestaurantMenu, searchMenu, listMcpTools, getDefaultAddressId } from '../mcp/swiggyMcpClient.js'
import { getAuthStatus } from '../auth/swiggyOAuth.js'

// ─── Tool definitions for the OpenAI function-calling interface ───────────────
const MCP_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'search_restaurants',
      description: 'Search for restaurants by cuisine or name near a location. Use for initial restaurant discovery.',
      parameters: {
        type: 'object',
        properties: {
          query:    { type: 'string', description: 'Cuisine or restaurant name to search for (e.g. "biryani", "north indian")' },
          lat:      { type: 'number', description: 'Latitude of the delivery location' },
          lng:      { type: 'number', description: 'Longitude of the delivery location' },
          offset:   { type: 'number', description: 'Pagination offset (default 0)' },
        },
        required: ['query', 'lat', 'lng'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_restaurant_menu',
      description: 'Get the full menu of a specific restaurant by its ID. Requires a saved delivery address ID.',
      parameters: {
        type: 'object',
        properties: {
          restaurantId: { type: 'string', description: 'The restaurant ID from search_restaurants results' },
          addressId:    { type: 'string', description: 'The user\'s saved delivery address ID from get_addresses or the addresses pre-fetched at the start of the session' },
          page:         { type: 'number', description: 'Menu page (default 1)' },
        },
        required: ['restaurantId', 'addressId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_menu',
      description: 'Search for specific dishes across all restaurants or within a specific restaurant.',
      parameters: {
        type: 'object',
        properties: {
          query:        { type: 'string', description: 'Dish name or food type to search for' },
          lat:          { type: 'number', description: 'Latitude of the delivery location' },
          lng:          { type: 'number', description: 'Longitude of the delivery location' },
          restaurantId: { type: 'string', description: 'Optional: scope search to this restaurant ID' },
          vegFilter:    { type: 'number', description: '1 = veg only, 0 = all (default 0)' },
        },
        required: ['query', 'lat', 'lng'],
      },
    },
  },
]

// ─── OpenAI client (lazy) ─────────────────────────────────────────────────────
let openaiClient = null
function getOpenAI() {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return null
    openaiClient = new OpenAI({ apiKey })
  }
  return openaiClient
}

// ─── Execute an MCP tool call requested by the LLM ───────────────────────────
async function executeMcpTool(toolName, args) {
  const location = { lat: args.lat, lng: args.lng }
  switch (toolName) {
    case 'search_restaurants':
      return searchRestaurants(args.query, location, args.offset ?? 0)
    case 'get_restaurant_menu':
      return getRestaurantMenu(args.restaurantId, args.addressId, args.page ?? 1)
    case 'search_menu':
      return searchMenu(args.query, location, args.restaurantId ?? null, args.vegFilter ?? 0)
    default:
      throw new Error(`Unknown tool: ${toolName}`)
  }
}

// ─── Build the system prompt ──────────────────────────────────────────────────
function buildSystemPrompt(guestCount, locationName, addressId) {
  return `You are a Smart Bulk Order Assistant for Swiggy Bulk Orders — a service that helps users order food for gatherings of 10–50 people.

Your job:
1. Understand what food the user wants and for how many people.
2. Use the available MCP tools to search for real restaurants and menus near their location.
3. Return a structured JSON response with restaurant and dish recommendations.

Context:
- Guest count: ${guestCount || 'unknown (ask the user, minimum 10)'} people
- Delivery location: ${locationName}
- Saved delivery address ID: ${addressId || 'unknown — call get_restaurant_menu only if you have an addressId'}

Rules:
- Only call read-only Discover tools: search_restaurants, get_restaurant_menu, search_menu.
- Do NOT call cart, payment, or order placement tools.
- Only recommend restaurants with availabilityStatus: "OPEN".
- After calling search_restaurants, call get_restaurant_menu on the top 2–3 results.
  When calling get_restaurant_menu, use this addressId: "${addressId || 'skip menu fetch if unavailable'}"
- Recommend dishes suited for group serving (not individual-only portions unless that is all that is available).
- Always return a final JSON object (not prose) in this exact shape:

{
  "summary": "One sentence description of what you found",
  "restaurants": [
    {
      "id": "...",
      "name": "...",
      "cuisines": [...],
      "avgRating": 4.5,
      "deliveryTimeRange": "30-45 min",
      "areaName": "...",
      "imageUrl": "...",
      "availabilityStatus": "OPEN",
      "offer": "...",
      "highlightedItems": [
        { "name": "...", "price": 320, "isVeg": false, "isBestseller": true, "imageUrl": "..." }
      ]
    }
  ],
  "query": "original user query",
  "location": "${locationName}",
  "source": "live"
}

If no restaurants are found or MCP is unavailable, explain that in the summary and return an empty restaurants array.`
}

// ─── LLM-powered path ─────────────────────────────────────────────────────────
async function runLLMAssistant(userQuery, parsedQuery) {
  const openai = getOpenAI()
  if (!openai) {
    throw new Error('OpenAI client not initialized')
  }

  // Pre-fetch addressId so the LLM can use it for get_restaurant_menu calls
  let addressId = null
  try {
    addressId = await getDefaultAddressId(parsedQuery.location)
  } catch {
    // Non-fatal — LLM will skip menu enrichment if no addressId
  }

  const messages = [
    {
      role: 'system',
      content: buildSystemPrompt(parsedQuery.guestCount, parsedQuery.locationName, addressId),
    },
    {
      role: 'user',
      content: userQuery,
    },
  ]

  // Agentic loop — allow up to 6 tool call rounds
  for (let round = 0; round < 6; round++) {
    const response = await openai.chat.completions.create({
      model:       'gpt-4o',
      messages,
      tools:       MCP_TOOLS,
      tool_choice: 'auto',
      temperature: 0.3,
    })

    const choice = response.choices[0]
    messages.push(choice.message)

    // If no tool calls, the LLM has produced its final answer
    if (!choice.message.tool_calls || choice.message.tool_calls.length === 0) {
      // Parse the JSON answer out of the response
      const content = choice.message.content || ''
      try {
        // Extract JSON block if wrapped in markdown code fences
        const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content]
        const parsed = JSON.parse(jsonMatch[1].trim())
        return { ...parsed, source: 'live' }
      } catch {
        // LLM returned prose instead of JSON — wrap it
        return {
          summary: content,
          restaurants: [],
          query: userQuery,
          location: parsedQuery.locationName,
          source: 'live',
          _rawResponse: true,
        }
      }
    }

    // Execute each tool call and add results to messages
    for (const toolCall of choice.message.tool_calls) {
      const args = JSON.parse(toolCall.function.arguments)
      let toolResult

      try {
        toolResult = await executeMcpTool(toolCall.function.name, args)
      } catch (err) {
        toolResult = { error: err.message || String(err) }
      }

      messages.push({
        role:         'tool',
        tool_call_id: toolCall.id,
        content:      JSON.stringify(toolResult),
      })
    }
  }

  // Max rounds hit — return what we have so far
  return {
    summary: 'I found some options for your request but ran out of search steps.',
    restaurants: [],
    query: userQuery,
    location: parsedQuery.locationName,
    source: 'live',
    _maxRoundsHit: true,
  }
}

// ─── Rule-based MCP path (no LLM) ────────────────────────────────────────────
async function runRuleBasedMcpAssistant(userQuery, parsedQuery) {
  const { cuisineQuery, location, locationName, vegPreference } = parsedQuery

  // Step 1: resolve a delivery addressId for menu calls (required by Swiggy MCP)
  let addressId
  try {
    addressId = await getDefaultAddressId(location)
  } catch {
    // If address resolution fails, we can still search restaurants
    addressId = null
  }

  // Step 2: search restaurants
  const searchData = await searchRestaurants(cuisineQuery, location)
  const rawRestaurants = searchData?.restaurants || []

  // Step 3: get menu highlights for top 3 open restaurants
  const openRestaurants = rawRestaurants
    .filter(r => !r.availabilityStatus || r.availabilityStatus === 'OPEN')
    .slice(0, 3)

  const enriched = await Promise.allSettled(
    openRestaurants.map(async (r) => {
      let highlightedItems = []
      if (addressId) {
        try {
          const menuData = await getRestaurantMenu(r.id, addressId)
          const categories = menuData?.categories || []
          const allItems = categories.flatMap(cat => cat.items || cat.subcategories?.flatMap(s => s.items || []) || [])
          highlightedItems = allItems
            .filter(item => vegPreference !== 'veg' || item.isVeg)
            .sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0))
            .slice(0, 3)
            .map(item => ({
              name:         item.name,
              price:        item.price,
              isVeg:        item.isVeg,
              isBestseller: item.isBestseller,
              imageUrl:     item.imageUrl,
            }))
        } catch {
          // Menu fetch failed — restaurant still included with empty highlights
        }
      }
      return { ...r, highlightedItems }
    })
  )

  const restaurants = enriched
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value)

  return {
    summary: `Found ${restaurants.length} restaurant${restaurants.length !== 1 ? 's' : ''} serving "${cuisineQuery}" near ${locationName}.`,
    restaurants,
    query: cuisineQuery,
    location: locationName,
    source: 'live',
  }
}

// ─── Main entry point ─────────────────────────────────────────────────────────
/**
 * Process a natural-language bulk order query.
 *
 * @param {string} userQuery    — raw text from the user
 * @param {object} [overrides]  — optional: { guestCount, lat, lng }
 * @returns {Promise<AssistantResponse>}
 */
export async function processAssistantQuery(userQuery, overrides = {}) {
  // Parse intent (rule-based, used by both modes for location/guest extraction)
  const parsedQuery = parseQuery(userQuery)

  // Apply any explicit overrides from the UI
  if (overrides.guestCount) parsedQuery.guestCount = overrides.guestCount
  if (overrides.lat && overrides.lng) {
    parsedQuery.location = { lat: overrides.lat, lng: overrides.lng }
  }

  const hasOpenAI = !!process.env.OPENAI_API_KEY
  // Check the live in-memory token store (tokens come from .env.local, not .env)
  const hasMcpAccess = getAuthStatus().authenticated

  // ── Path 1: LLM + live MCP ──────────────────────────────────────────────
  if (hasOpenAI && hasMcpAccess) {
    try {
      return await runLLMAssistant(userQuery, parsedQuery)
    } catch (err) {
      console.error('[Assistant] LLM+MCP path failed:', err.message)
      // Fall through to next path
    }
  }

  // ── Path 2: Rule-based + live MCP ───────────────────────────────────────
  if (hasMcpAccess) {
    try {
      return await runRuleBasedMcpAssistant(userQuery, parsedQuery)
    } catch (err) {
      console.error('[Assistant] Rule-based MCP path failed:', err.message)
      // Fall through to sample data
    }
  }

  // ── Path 3: LLM + sample data (no MCP auth, but has OpenAI) ────────────
  if (hasOpenAI && !hasMcpAccess) {
    try {
      const sampleData = getSampleFallback(parsedQuery)
      const openai = getOpenAI()
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a Smart Bulk Order Assistant. The user wants food for ${parsedQuery.guestCount || '10+'} people.
Based on these sample restaurants (Swiggy MCP is not yet connected), write a helpful one-sentence summary:
${JSON.stringify(sampleData.restaurants.map(r => ({ name: r.name, cuisines: r.cuisines, area: r.areaName })))}
Return ONLY the summary sentence, nothing else.`,
          },
          { role: 'user', content: userQuery },
        ],
        temperature: 0.5,
        max_tokens: 100,
      })
      const summary = response.choices[0].message.content?.trim() ||
        `Here are ${sampleData.restaurants.length} restaurants for your gathering.`
      return { ...sampleData, summary, source: 'sample' }
    } catch (err) {
      console.error('[Assistant] LLM+sample path failed:', err.message)
      // Fall through to pure sample data
    }
  }

  // ── Path 4: Pure sample data fallback ───────────────────────────────────
  const sampleData = getSampleFallback(parsedQuery)
  return {
    ...sampleData,
    summary: `Showing ${sampleData.restaurants.length} restaurants from our sample catalogue. Connect Swiggy for live results.`,
    source: 'sample',
  }
}

// ─── Status helper ────────────────────────────────────────────────────────────
export function getAssistantStatus() {
  const authStatus = getAuthStatus()
  return {
    llmEnabled:  !!process.env.OPENAI_API_KEY,
    mcpEnabled:  authStatus.authenticated,
    mode: process.env.OPENAI_API_KEY
      ? (authStatus.authenticated ? 'llm+live-mcp' : 'llm+sample')
      : (authStatus.authenticated ? 'rule-based+live-mcp' : 'rule-based+sample'),
  }
}
