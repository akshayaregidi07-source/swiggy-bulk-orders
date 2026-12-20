/**
 * queryParser.js
 * Rule-based fallback parser — extracts intent from natural language
 * when no OpenAI API key is configured.
 *
 * Extracts:
 *   - cuisineQuery: best search string for search_restaurants / search_menu
 *   - guestCount:   number of people (10–50 clamped)
 *   - location:     lat/lng (from known Hyderabad localities or a default)
 *   - vegPreference: 'veg' | 'nonveg' | null
 *   - dishQuery:    specific dish mentioned
 */

// ─── Known Hyderabad locality → approximate coordinates ───────────────────────
const HYDERABAD_LOCALITIES = {
  'jubilee hills':    { lat: 17.4315, lng: 78.4082 },
  'banjara hills':    { lat: 17.4126, lng: 78.4482 },
  'hitech city':      { lat: 17.4474, lng: 78.3762 },
  'gachibowli':       { lat: 17.4401, lng: 78.3489 },
  'kondapur':         { lat: 17.4681, lng: 78.3573 },
  'madhapur':         { lat: 17.4484, lng: 78.3908 },
  'secunderabad':     { lat: 17.4399, lng: 78.4983 },
  'ameerpet':         { lat: 17.4374, lng: 78.4487 },
  'kukatpally':       { lat: 17.4849, lng: 78.4138 },
  'begumpet':         { lat: 17.4443, lng: 78.4659 },
  'somajiguda':       { lat: 17.4218, lng: 78.4604 },
  'nampally':         { lat: 17.3857, lng: 78.4713 },
  'old city':         { lat: 17.3617, lng: 78.4747 },
  'lb nagar':         { lat: 17.3466, lng: 78.5490 },
  'dilsukhnagar':     { lat: 17.3686, lng: 78.5248 },
  'uppal':            { lat: 17.4056, lng: 78.5590 },
  'kompally':         { lat: 17.5438, lng: 78.4863 },
  'miyapur':          { lat: 17.4967, lng: 78.3537 },
  'manikonda':        { lat: 17.4063, lng: 78.3912 },
  'tolichowki':       { lat: 17.3985, lng: 78.4248 },
  'mehdipatnam':      { lat: 17.3929, lng: 78.4406 },
}

// Default: Jubilee Hills, Hyderabad (central, well-served area)
const DEFAULT_LOCATION = { lat: 17.4315, lng: 78.4082 }

// ─── Cuisine keyword groups ───────────────────────────────────────────────────
const CUISINE_KEYWORDS = {
  biryani:       ['biryani', 'biriyani', 'dum biryani'],
  pizza:         ['pizza', 'pizzeria'],
  burger:        ['burger', 'burgers', 'sandwich', 'wraps'],
  chinese:       ['chinese', 'noodles', 'fried rice', 'manchurian', 'momos'],
  'north indian': ['north indian', 'punjabi', 'butter chicken', 'dal makhani', 'naan', 'roti', 'paratha'],
  'south indian': ['south indian', 'dosa', 'idli', 'sambar', 'vada', 'uttapam', 'chettinad'],
  thali:         ['thali', 'meals'],
  desserts:      ['dessert', 'sweets', 'ice cream', 'cake', 'gulab jamun'],
  kebab:         ['kebab', 'tikka', 'seekh', 'grilled'],
  seafood:       ['seafood', 'fish', 'prawn', 'crab', 'lobster'],
  mughlai:       ['mughlai', 'awadhi', 'lucknowi'],
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractGuestCount(text) {
  // "25 people", "for 20 guests", "30 persons", "group of 15"
  const patterns = [
    /\b(\d{1,2})\s*(?:people|persons?|guests?|pax|heads?)\b/i,
    /\b(?:for|feeding|ordering for|group of)\s+(\d{1,2})\b/i,
    /\b(\d{1,2})\s*(?:of us|colleagues?|friends?|family members?)\b/i,
  ]
  for (const re of patterns) {
    const m = text.match(re)
    if (m) {
      const n = parseInt(m[1], 10)
      return Math.max(10, Math.min(50, n))
    }
  }
  return null
}

function extractLocation(text) {
  const lower = text.toLowerCase()
  for (const [name, coords] of Object.entries(HYDERABAD_LOCALITIES)) {
    if (lower.includes(name)) return { name, coords }
  }
  return null
}

function extractCuisine(text) {
  const lower = text.toLowerCase()
  for (const [cuisine, keywords] of Object.entries(CUISINE_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) return { cuisine, keyword: kw }
    }
  }
  return null
}

function extractVegPreference(text) {
  const lower = text.toLowerCase()
  if (/\bveg\b(?:etarian)?/.test(lower) && !/non.?veg/i.test(lower)) return 'veg'
  if (/non.?veg/i.test(lower)) return 'nonveg'
  return null
}

// ─── Main parse function ──────────────────────────────────────────────────────
/**
 * @param {string} userQuery
 * @returns {{
 *   cuisineQuery: string,
 *   guestCount: number | null,
 *   location: { lat: number, lng: number },
 *   locationName: string,
 *   vegPreference: 'veg' | 'nonveg' | null,
 *   dishQuery: string | null,
 * }}
 */
export function parseQuery(userQuery) {
  const guestCount  = extractGuestCount(userQuery)
  const locResult   = extractLocation(userQuery)
  const cuisineResult = extractCuisine(userQuery)
  const vegPref     = extractVegPreference(userQuery)

  const location     = locResult ? locResult.coords : DEFAULT_LOCATION
  const locationName = locResult ? locResult.name : 'Jubilee Hills, Hyderabad'

  // Build the best search query for search_restaurants
  let cuisineQuery = cuisineResult ? cuisineResult.keyword : userQuery.trim()
  // If veg and no cuisine, search generically
  if (!cuisineResult && vegPref === 'veg') cuisineQuery = 'vegetarian food'

  return {
    cuisineQuery,
    guestCount,
    location,
    locationName,
    vegPreference: vegPref,
    dishQuery: cuisineResult ? cuisineResult.keyword : null,
  }
}
