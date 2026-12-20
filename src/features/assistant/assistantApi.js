/**
 * assistantApi.js
 * Frontend API client for the Smart Bulk Order Assistant backend.
 * All backend calls are routed through Vite's proxy (/api → localhost:3001).
 */

const API_BASE = '/api'

/**
 * Send a natural-language query to the assistant.
 * @param {string} query        — user's input text
 * @param {number} guestCount   — from GuestCountContext
 * @returns {Promise<AssistantResult>}
 */
export async function queryAssistant(query, guestCount) {
  const res = await fetch(`${API_BASE}/assistant/query`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ query, guestCount }),
  })

  const json = await res.json()

  if (!res.ok) {
    if (res.status === 401) {
      throw { code: 'NOT_AUTHENTICATED', authUrl: json.authUrl }
    }
    throw new Error(json.error || `Assistant query failed (${res.status})`)
  }

  return json.data
}

/**
 * Get current assistant and backend status.
 */
export async function getAssistantStatus() {
  const res = await fetch(`${API_BASE}/assistant/status`)
  const json = await res.json()
  return json.data
}

/**
 * Get current Swiggy auth status.
 */
export async function getAuthStatus() {
  const res = await fetch('/auth/status')
  const json = await res.json()
  return json.data
}
