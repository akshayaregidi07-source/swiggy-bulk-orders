/**
 * AssistantPanel
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Smart Bulk Order Assistant UI.
 *
 * Renders:
 *   – Natural language input with example prompt chips
 *   – Loading state with animated dots
 *   – Error / auth-required states
 *   – Structured restaurant cards with highlighted dishes
 *   – "View Full Menu" action that navigates to the existing MenuPage
 *     (for sample restaurant IDs) or passes the MCP restaurant ID as state
 *
 * Props:
 *   none — reads guestCount from GuestCountContext
 *
 * Does NOT modify CartContext, BulkOrdersLanding, or any shared file.
 */
import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Send, AlertCircle, Star, Clock, Sparkles } from 'lucide-react'
import { useGuestCount } from '../../context/GuestCountContext'
import { queryAssistant, getAssistantStatus } from './assistantApi'
import './AssistantPanel.css'

// ─── Static example prompts ───────────────────────────────────────────────────
const EXAMPLE_PROMPTS = [
  'Find biryani for 25 people near Jubilee Hills',
  'Veg food for 30 colleagues in Banjara Hills',
  'North Indian thali for a birthday party of 20',
  'South Indian meals for 15 people in Hitech City',
]

// ─── Veg indicator ────────────────────────────────────────────────────────────
function VegDot({ isVeg }) {
  return (
    <span className={`assistant-dish-chip__veg ${isVeg ? 'assistant-dish-chip__veg--veg' : 'assistant-dish-chip__veg--nonveg'}`}>
      <span className="assistant-dish-chip__veg-dot" />
    </span>
  )
}

// ─── Single dish chip ─────────────────────────────────────────────────────────
function DishChip({ item }) {
  const price = item.price
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(item.price)
    : null
  return (
    <span className="assistant-dish-chip">
      <VegDot isVeg={item.isVeg} />
      {item.name}
      {price && <span style={{ color: '#93959F' }}> {price}</span>}
      {item.isBestseller && <span title="Bestseller">🔥</span>}
    </span>
  )
}

// ─── Restaurant result card ───────────────────────────────────────────────────
function RestaurantCard({ restaurant, onSelect }) {
  const cuisines = Array.isArray(restaurant.cuisines)
    ? restaurant.cuisines.join(', ')
    : restaurant.cuisines || ''

  const rating = restaurant.avgRating ? Number(restaurant.avgRating).toFixed(1) : null

  return (
    <article className="assistant-rest-card" onClick={() => onSelect(restaurant)} role="button" tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onSelect(restaurant)}>
      {restaurant.imageUrl && (
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="assistant-rest-card__img"
          loading="lazy"
        />
      )}
      <div className="assistant-rest-card__body">
        <h3 className="assistant-rest-card__name">{restaurant.name}</h3>
        <p className="assistant-rest-card__cuisine">{cuisines}</p>
        <div className="assistant-rest-card__meta">
          {rating && (
            <span className="assistant-rest-card__rating">
              <Star size={11} fill="currentColor" />
              {rating}
            </span>
          )}
          {rating && <span className="assistant-rest-card__sep">·</span>}
          {restaurant.deliveryTimeRange && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Clock size={11} />
              {restaurant.deliveryTimeRange}
            </span>
          )}
          {restaurant.areaName && (
            <>
              <span className="assistant-rest-card__sep">·</span>
              <span>{restaurant.areaName}</span>
            </>
          )}
        </div>

        {/* Highlighted dishes */}
        {restaurant.highlightedItems && restaurant.highlightedItems.length > 0 && (
          <div className="assistant-dishes">
            {restaurant.highlightedItems.map((item, i) => (
              <DishChip key={i} item={item} />
            ))}
          </div>
        )}

        {restaurant.offer && (
          <div>
            <span className="assistant-rest-card__offer">{restaurant.offer}</span>
          </div>
        )}

        <span className="assistant-rest-card__cta">View Full Menu →</span>
      </div>
    </article>
  )
}

// ─── Loading dots ─────────────────────────────────────────────────────────────
function LoadingDots() {
  return (
    <div className="assistant-loading">
      <div className="assistant-loading__dots">
        <span className="assistant-loading__dot" />
        <span className="assistant-loading__dot" />
        <span className="assistant-loading__dot" />
      </div>
      <span>Searching restaurants…</span>
    </div>
  )
}

// ─── Main AssistantPanel ──────────────────────────────────────────────────────
export default function AssistantPanel() {
  const navigate = useNavigate()
  const { guestCount } = useGuestCount()

  const [inputValue, setInputValue]   = useState('')
  const [isLoading, setIsLoading]     = useState(false)
  const [result, setResult]           = useState(null)
  const [error, setError]             = useState(null)
  const [authRequired, setAuthRequired] = useState(false)
  const [mode, setMode]               = useState(null)

  const textareaRef = useRef(null)

  // Load assistant status once on mount
  useEffect(() => {
    getAssistantStatus()
      .then(s => setMode(s?.mode || null))
      .catch(() => {})
  }, [])

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }, [inputValue])

  const handleSubmit = useCallback(async (queryText) => {
    const q = (queryText || inputValue).trim()
    if (!q || isLoading) return

    setIsLoading(true)
    setError(null)
    setAuthRequired(false)
    setResult(null)

    try {
      const data = await queryAssistant(q, guestCount)
      setResult(data)
    } catch (err) {
      if (err?.code === 'NOT_AUTHENTICATED') {
        setAuthRequired(true)
      } else {
        setError(err?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }, [inputValue, guestCount, isLoading])

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  function handleHintClick(hint) {
    setInputValue(hint)
    // Focus the input so user can edit or submit immediately
    textareaRef.current?.focus()
  }

  // Restaurant selection → navigate to MenuPage
  // For sample restaurants (id: "sample-1" etc), navigate to our existing menu routes
  // For live MCP restaurants, navigate with state so the menu page can handle them
  function handleRestaurantSelect(restaurant) {
    if (restaurant.isSampleData) {
      // Map sample IDs to our existing static restaurant IDs (1, 2, 3)
      const sampleIdMap = { 'sample-1': 1, 'sample-2': 2, 'sample-3': 3 }
      const staticId = sampleIdMap[restaurant.id]
      if (staticId) {
        navigate(`/menu/${staticId}`)
        return
      }
    }
    // Live MCP restaurant — navigate with state; MenuPage will show a live menu stub
    navigate(`/menu/${restaurant.id}`, {
      state: { mcpRestaurant: restaurant, fromAssistant: true },
    })
  }

  // Determine mode label
  function getModeLabel() {
    if (!mode) return null
    if (mode.includes('llm+live')) return 'AI + Live'
    if (mode.includes('llm+sample')) return 'AI + Sample Data'
    if (mode.includes('live')) return 'Live'
    return 'Sample Data'
  }

  const modeLabel = getModeLabel()

  return (
    <div className="assistant-panel">
      {/* Header */}
      <div className="assistant-panel__header">
        <div className="assistant-panel__icon">
          <Bot size={16} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div className="assistant-panel__title">Smart Bulk Order Assistant</div>
          <div className="assistant-panel__subtitle">Describe what you need in plain language</div>
        </div>
        {modeLabel && (
          <span className="assistant-panel__mode-badge">
            <Sparkles size={9} style={{ display: 'inline', marginRight: 3 }} />
            {modeLabel}
          </span>
        )}
      </div>

      {/* Input area */}
      <div className="assistant-panel__body">
        <div className="assistant-input-row">
          <textarea
            ref={textareaRef}
            className="assistant-input"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`E.g. "Find biryani restaurants for ${guestCount} people near Jubilee Hills"`}
            disabled={isLoading}
            rows={1}
            aria-label="Describe your food requirement"
          />
          <button
            className="assistant-submit-btn"
            onClick={() => handleSubmit()}
            disabled={!inputValue.trim() || isLoading}
            aria-label="Search"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Example prompt chips */}
        {!result && !isLoading && (
          <div className="assistant-hints" aria-label="Example queries">
            {EXAMPLE_PROMPTS.map((hint) => (
              <button
                key={hint}
                className="assistant-hint-chip"
                onClick={() => handleHintClick(hint)}
                type="button"
              >
                {hint}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && <LoadingDots />}

      {/* Auth required */}
      {authRequired && !isLoading && (
        <div className="assistant-auth-notice">
          <strong>Connect your Swiggy account</strong> to search live restaurants.
          <br />
          <a href="http://localhost:3001/auth/start" className="assistant-auth-notice__link" target="_blank" rel="noreferrer">
            Connect Swiggy Account →
          </a>
        </div>
      )}

      {/* Error */}
      {error && !isLoading && (
        <div className="assistant-error">
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            {error}{' '}
            <span
              className="assistant-error__link"
              onClick={() => { setError(null); handleSubmit() }}
            >
              Try again
            </span>
          </span>
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <>
          {/* Summary bar */}
          <div className="assistant-results-summary">
            <span>{result.summary}</span>
            <span className={`assistant-results-summary__source assistant-results-summary__source--${result.source === 'live' ? 'live' : 'sample'}`}>
              {result.source === 'live' ? '● Live' : '◎ Sample'}
            </span>
          </div>

          {/* Restaurant cards */}
          {result.restaurants && result.restaurants.length > 0 ? (
            <div className="assistant-results">
              <div className="assistant-results__list">
                {result.restaurants.map((r, i) => (
                  <RestaurantCard
                    key={r.id || i}
                    restaurant={r}
                    onSelect={handleRestaurantSelect}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="assistant-empty">
              No restaurants found for your request. Try a different cuisine or location.
            </div>
          )}
        </>
      )}
    </div>
  )
}
