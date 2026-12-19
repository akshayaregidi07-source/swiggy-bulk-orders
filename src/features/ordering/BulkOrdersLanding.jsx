/**
 * BulkOrdersLanding
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Step-1 of the bulk-orders flow:
 *   – Hero tagline
 *   – People selector (10–50, hard clamped)
 *   – Restaurant cards
 *
 * Guest count is stored in GuestCountContext so every downstream
 * component (Menu, Cart, Checkout) can read it.
 *
 * INTEGRATION NOTES:
 *   Likitha: read guestCount from useGuestCount() for discount slab.
 *   Yasasvi: read guestCount from useGuestCount() for order summary.
 */
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, ChevronLeft, Star, Clock, Wifi, WifiOff, Loader } from 'lucide-react'
import { useGuestCount, GUEST_MIN, GUEST_MAX } from '../../context/GuestCountContext'
import { restaurants } from '../../data/restaurants'
import AssistantPanel from '../assistant/AssistantPanel'
import './BulkOrdersLanding.css'

/* ── Swiggy Connection Section ───────────────────────────────────────────── */
function SwiggyConnect() {
  const [status, setStatus] = useState('loading')   // loading | unknown | disconnected | connected | failed
  const [expiresIn, setExpiresIn] = useState(null)

  async function checkStatus() {
    setStatus('loading')
    try {
      const res = await fetch('/auth/status')
      const json = await res.json()
      if (json.success && json.data?.authenticated) {
        setStatus('connected')
        setExpiresIn(json.data.expiresIn)
      } else {
        setStatus('disconnected')
      }
    } catch {
      setStatus('failed')
    }
  }

  // Check on mount + re-check when user returns from OAuth (URL param)
  useEffect(() => {
    checkStatus()
    // If the page was opened with ?auth=success, the user just finished OAuth
    const params = new URLSearchParams(window.location.search)
    if (params.get('auth')) {
      // Clean the URL without reloading
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  function handleConnect() {
    setStatus('connecting')
    window.location.href = '/auth/start'
  }

  const days = expiresIn ? Math.round(expiresIn / 86400) : null

  return (
    <div className="swiggy-connect">
      <div className="swiggy-connect__header">
        <div className="swiggy-connect__icon-wrap">
          {status === 'connected'
            ? <Wifi size={18} color="#267E3E" />
            : <WifiOff size={18} color="#93959F" />
          }
        </div>
        <div>
          <div className="swiggy-connect__title">Connect your Swiggy Account</div>
          <div className="swiggy-connect__subtitle">
            Connect to Swiggy to access live restaurant and menu information
          </div>
        </div>
      </div>

      <div className="swiggy-connect__body">
        {status === 'loading' && (
          <div className="swiggy-connect__state swiggy-connect__state--loading">
            <Loader size={15} className="swiggy-connect__spinner" />
            Checking connection…
          </div>
        )}

        {status === 'connected' && (
          <div className="swiggy-connect__state swiggy-connect__state--connected">
            <span className="swiggy-connect__dot swiggy-connect__dot--green" />
            Connected
            {days !== null && (
              <span className="swiggy-connect__expiry">
                (token valid for {days} day{days !== 1 ? 's' : ''})
              </span>
            )}
          </div>
        )}

        {status === 'disconnected' && (
          <>
            <div className="swiggy-connect__state swiggy-connect__state--disconnected">
              <span className="swiggy-connect__dot swiggy-connect__dot--grey" />
              Not connected
            </div>
            <button className="swiggy-connect__btn" onClick={handleConnect}>
              Connect Swiggy Account
            </button>
          </>
        )}

        {status === 'connecting' && (
          <div className="swiggy-connect__state swiggy-connect__state--loading">
            <Loader size={15} className="swiggy-connect__spinner" />
            Redirecting to Swiggy authentication…
          </div>
        )}

        {status === 'failed' && (
          <>
            <div className="swiggy-connect__state swiggy-connect__state--failed">
              <span className="swiggy-connect__dot swiggy-connect__dot--red" />
              Unable to verify connection
            </div>
            <button className="swiggy-connect__btn swiggy-connect__btn--secondary" onClick={checkStatus}>
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  )
}


function GuestCounter() {
  const { guestCount, setGuestCount } = useGuestCount()

  function dec() { setGuestCount(guestCount - 1) }
  function inc() { setGuestCount(guestCount + 1) }

  const pct = ((guestCount - GUEST_MIN) / (GUEST_MAX - GUEST_MIN)) * 100

  return (
    <div className="guest-counter">
      <div className="guest-counter__header">
        <Users size={18} color="#FC8019" />
        <span className="guest-counter__title">How many people are you ordering for?</span>
      </div>

      <div className="guest-counter__controls">
        <button
          className="guest-counter__btn"
          onClick={dec}
          disabled={guestCount <= GUEST_MIN}
          aria-label="Decrease guest count"
        >
          −
        </button>
        <div className="guest-counter__display">
          <span className="guest-counter__number">{guestCount}</span>
          <span className="guest-counter__unit">people</span>
        </div>
        <button
          className="guest-counter__btn"
          onClick={inc}
          disabled={guestCount >= GUEST_MAX}
          aria-label="Increase guest count"
        >
          +
        </button>
      </div>

      {/* Slider track */}
      <div className="guest-counter__track" aria-hidden="true">
        <div className="guest-counter__fill" style={{ width: `${pct}%` }} />
        <div className="guest-counter__thumb" style={{ left: `${pct}%` }} />
      </div>
      <div className="guest-counter__range-labels">
        <span>{GUEST_MIN} min</span>
        <span>{GUEST_MAX} max</span>
      </div>

      {/* Discount hint */}
      <div className="guest-counter__discount-hint">
        {guestCount >= 40 && <span className="guest-counter__slab guest-counter__slab--20">🎉 20% bulk discount applies</span>}
        {guestCount >= 30 && guestCount < 40 && <span className="guest-counter__slab guest-counter__slab--15">🎊 15% bulk discount applies</span>}
        {guestCount >= 20 && guestCount < 30 && <span className="guest-counter__slab guest-counter__slab--10">✨ 10% bulk discount applies</span>}
        {guestCount >= 10 && guestCount < 20 && <span className="guest-counter__slab guest-counter__slab--5">👍 5% bulk discount applies</span>}
      </div>
    </div>
  )
}

/* ── Restaurant card ─────────────────────────────────────────────────────── */
function RestaurantCard({ restaurant }) {
  const navigate = useNavigate()

  return (
    <div
      className="bulk-rest-card"
      onClick={() => navigate(`/menu/${restaurant.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/menu/${restaurant.id}`)}
    >
      <div className="bulk-rest-card__img-wrap">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="bulk-rest-card__img"
          loading="lazy"
        />
        {restaurant.bulkDiscount && (
          <span className="bulk-rest-card__discount-badge">Bulk Discount</span>
        )}
      </div>
      <div className="bulk-rest-card__body">
        <h3 className="bulk-rest-card__name">{restaurant.name}</h3>
        <p className="bulk-rest-card__cuisine">{restaurant.cuisine}</p>
        <div className="bulk-rest-card__meta">
          <span className="bulk-rest-card__rating">
            <Star size={12} fill="#267E3E" color="#267E3E" />
            {restaurant.rating}
          </span>
          <span className="bulk-rest-card__dot-sep">·</span>
          <span className="bulk-rest-card__time">
            <Clock size={12} />
            {restaurant.deliveryTime}
          </span>
          <span className="bulk-rest-card__dot-sep">·</span>
          <span className="bulk-rest-card__people">
            <Users size={12} />
            Up to {restaurant.maxPeople}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function BulkOrdersLanding() {
  const navigate = useNavigate()
  const { guestCount } = useGuestCount()

  return (
    <div className="bulk-landing">
      {/* Header */}
      <div className="bulk-landing__header">
        <button
          className="bulk-landing__back"
          onClick={() => navigate('/')}
          aria-label="Go back"
        >
          <ChevronLeft size={22} color="#fff" />
        </button>
        <div className="bulk-landing__header-text">
          <h1 className="bulk-landing__title">Bulk Orders</h1>
          <p className="bulk-landing__sub">Food for gatherings &amp; events</p>
        </div>
        <div className="bulk-landing__guest-pill">
          <Users size={13} />
          <span>{guestCount} people</span>
        </div>
      </div>

      {/* Hero text */}
      <div className="bulk-landing__hero">
        <p className="bulk-landing__hero-title">Food for everyone. One order.</p>
        <p className="bulk-landing__hero-sub">
          Order delicious food for your gatherings, celebrations and group events.
        </p>
      </div>

      {/* Guest count selector */}
      <div className="bulk-landing__section">
        <GuestCounter />
      </div>

      {/* Smart Bulk Order Assistant */}
      <div className="bulk-landing__section">
        <h2 className="bulk-landing__section-title">
          Smart Assistant
        </h2>
        <p className="bulk-landing__section-sub">
          Describe what you need in plain language and we'll find the right restaurants
        </p>
        <AssistantPanel />
      </div>

      {/* Swiggy Connection */}
      <div className="bulk-landing__section">
        <SwiggyConnect />
      </div>

      {/* Restaurant listing */}
      <div className="bulk-landing__section">
        <h2 className="bulk-landing__section-title">
          Restaurants for your gathering
        </h2>
        <p className="bulk-landing__section-sub">
          All restaurants below accept bulk orders for up to {GUEST_MAX} people
        </p>
        <div className="bulk-landing__restaurants">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </div>

      <div style={{ height: 32 }} />
    </div>
  )
}
