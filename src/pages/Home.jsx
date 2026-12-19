/**
 * Home.jsx  –  Swiggy mobile home screen replica
 * Developer: Akshaya  (feature/bulk-ordering)
 *
 * Replicates the actual Swiggy mobile UI:
 *   A. Dark charcoal header — location + promo strip
 *   B. Category navigation — Food · Instamart · Dineout · Scenes · Bulk Orders
 *   C. White rounded search bar + veg filter
 *   D. Promotional banner carousel
 *   E. "What's on your mind?" food-type scroll
 *   F. Bottom tab bar
 *
 * Only "Bulk Orders" navigates to a live route.
 * The other four categories are visual-only as per requirements.
 *
 * NOTE FOR KEERTHANA:
 *   This file is owned by Akshaya until Keerthana's restaurant-discovery
 *   module is ready. When you take ownership, preserve:
 *     – The GuestCountProvider wrapper in App.jsx
 *     – The /bulk-orders route
 *     – The bottom tab bar's cart badge (uses CartContext)
 */
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Home.css'

/* ── Category data ───────────────────────────────────────────────────────── */
const CATEGORIES = [
  {
    id: 'food',
    label: 'Food',
    active: false,
    navigable: false,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#FC8019" opacity="0.15"/>
        <path d="M14 16h20M14 24h20M14 32h12" stroke="#FC8019" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="34" cy="32" r="4" fill="#FC8019"/>
      </svg>
    ),
  },
  {
    id: 'instamart',
    label: 'Instamart',
    active: false,
    navigable: false,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#60C05A" opacity="0.15"/>
        <path d="M18 12l-4 8h20l-4-8H18z" fill="#60C05A" opacity="0.5"/>
        <rect x="12" y="20" width="24" height="16" rx="2" fill="#60C05A" opacity="0.7"/>
        <path d="M20 20v-2a4 4 0 018 0v2" stroke="#60C05A" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'dineout',
    label: 'Dineout',
    active: false,
    navigable: false,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#E8505B" opacity="0.15"/>
        <path d="M16 14v8a6 6 0 0012 0v-8" stroke="#E8505B" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M22 14v20M22 34h4" stroke="#E8505B" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="30" cy="17" r="3" fill="#E8505B" opacity="0.6"/>
      </svg>
    ),
  },
  {
    id: 'scenes',
    label: 'Scenes',
    active: false,
    navigable: false,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#7B61FF" opacity="0.15"/>
        <rect x="12" y="16" width="24" height="16" rx="3" fill="#7B61FF" opacity="0.5"/>
        <circle cx="20" cy="22" r="3" fill="#7B61FF"/>
        <path d="M12 32l8-8 6 6 4-4 6 6" stroke="#7B61FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'bulk-orders',
    label: 'Bulk Orders',
    active: true,
    navigable: true,
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#FC8019" opacity="0.18"/>
        {/* Table */}
        <rect x="10" y="26" width="28" height="3" rx="1.5" fill="#FC8019"/>
        <rect x="12" y="29" width="3" height="7" rx="1" fill="#FC8019" opacity="0.7"/>
        <rect x="33" y="29" width="3" height="7" rx="1" fill="#FC8019" opacity="0.7"/>
        {/* Plates */}
        <circle cx="18" cy="24" r="4" fill="#FC8019" opacity="0.4"/>
        <circle cx="18" cy="24" r="2.5" fill="#FC8019" opacity="0.7"/>
        <circle cx="30" cy="24" r="4" fill="#FC8019" opacity="0.4"/>
        <circle cx="30" cy="24" r="2.5" fill="#FC8019" opacity="0.7"/>
        {/* People */}
        <circle cx="14" cy="16" r="3" fill="#FC8019" opacity="0.6"/>
        <circle cx="24" cy="15" r="3" fill="#FC8019" opacity="0.6"/>
        <circle cx="34" cy="16" r="3" fill="#FC8019" opacity="0.6"/>
      </svg>
    ),
  },
]

/* ── Food-type chips (What's on your mind) ──────────────────────────────── */
const FOOD_TYPES = [
  { label: 'Biryani',   emoji: '🍛', bg: '#FFF3E0' },
  { label: 'Pizza',     emoji: '🍕', bg: '#FCE4EC' },
  { label: 'Burger',    emoji: '🍔', bg: '#F3E5F5' },
  { label: 'Thali',     emoji: '🍱', bg: '#E8F5E9' },
  { label: 'Desserts',  emoji: '🍰', bg: '#FFF8E1' },
  { label: 'Chinese',   emoji: '🥡', bg: '#E3F2FD' },
  { label: 'Wraps',     emoji: '🌯', bg: '#F1F8E9' },
  { label: 'Drinks',    emoji: '🧃', bg: '#E0F7FA' },
]

/* ── Promo banners ───────────────────────────────────────────────────────── */
const BANNERS = [
  {
    id: 1,
    bg: 'linear-gradient(135deg, #FC8019 0%, #e6701a 100%)',
    title: 'Order for your gathering',
    sub: 'Up to 20% off on bulk orders',
    emoji: '🎉',
  },
  {
    id: 2,
    bg: 'linear-gradient(135deg, #267E3E 0%, #1a5c2e 100%)',
    title: 'Fresh & healthy meals',
    sub: 'Curated menus for every event',
    emoji: '🥗',
  },
  {
    id: 3,
    bg: 'linear-gradient(135deg, #282C3F 0%, #3d4257 100%)',
    title: 'Plan ahead, eat well',
    sub: 'Schedule delivery up to 3 days early',
    emoji: '📅',
  },
]

/* ── Component ───────────────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate()
  const { getTotalItems } = useCart()
  const totalItems = getTotalItems()
  const [activeBanner, setActiveBanner] = useState(0)

  function handleCategoryClick(cat) {
    if (cat.navigable) navigate('/bulk-orders')
    // Other categories are visual-only
  }

  return (
    <div className="home">

      {/* ── A. Dark header ─────────────────────────────────────────────── */}
      <header className="home-header">
        <div className="home-header__location">
          <div className="home-header__location-row">
            <span className="home-header__location-type">Home</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="home-header__chevron">
              <path d="M3 4.5L6 7.5L9 4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="home-header__address">Jubilee Hills, Hyderabad, Telangana</p>
        </div>
        <div className="home-header__right">
          <button className="home-header__icon-btn" aria-label="Offers">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M9.5 14.5L14.5 9.5M9.5 9.5h.01M14.5 14.5h.01" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M3 12L12 3l9 9-9 9-9-9z" stroke="white" strokeWidth="1.8" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="home-header__icon-btn" aria-label="Profile">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" stroke="white" strokeWidth="1.8"/>
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </header>

      {/* ── B. Category navigation ─────────────────────────────────────── */}
      <nav className="home-cats" aria-label="App categories">
        <div className="home-cats__inner">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`home-cat${cat.active ? ' home-cat--active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
              aria-label={cat.label}
            >
              <div className="home-cat__icon">{cat.icon}</div>
              <span className="home-cat__label">{cat.label}</span>
              {cat.active && <span className="home-cat__dot" />}
            </button>
          ))}
        </div>
      </nav>

      {/* ── C. Search + veg filter ─────────────────────────────────────── */}
      <div className="home-search-row">
        <div className="home-search">
          <svg className="home-search__icon" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#93959F" strokeWidth="2"/>
            <path d="M16.5 16.5L21 21" stroke="#93959F" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="home-search__placeholder">Search for restaurants and food</span>
          <svg className="home-search__mic" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="2" width="6" height="11" rx="3" stroke="#93959F" strokeWidth="1.8"/>
            <path d="M5 10a7 7 0 0014 0M12 19v3M9 22h6" stroke="#93959F" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>
        <button className="home-veg-toggle" aria-label="Vegetarian filter">
          <span className="home-veg-toggle__dot" />
          <span className="home-veg-toggle__label">Veg</span>
        </button>
      </div>

      {/* ── D. Promo banners ───────────────────────────────────────────── */}
      <div className="home-banners">
        <div className="home-banners__track" style={{ transform: `translateX(${-activeBanner * 100}%)` }}>
          {BANNERS.map((b) => (
            <div
              key={b.id}
              className="home-banner"
              style={{ background: b.bg }}
              onClick={() => navigate('/bulk-orders')}
            >
              <div className="home-banner__text">
                <p className="home-banner__title">{b.title}</p>
                <p className="home-banner__sub">{b.sub}</p>
              </div>
              <span className="home-banner__emoji">{b.emoji}</span>
            </div>
          ))}
        </div>
        <div className="home-banners__dots">
          {BANNERS.map((_, i) => (
            <button
              key={i}
              className={`home-banners__dot${i === activeBanner ? ' home-banners__dot--active' : ''}`}
              onClick={() => setActiveBanner(i)}
              aria-label={`Banner ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ── E. What's on your mind ─────────────────────────────────────── */}
      <section className="home-section">
        <h2 className="home-section__title">What's on your mind?</h2>
        <div className="home-foodtypes">
          {FOOD_TYPES.map((f) => (
            <button
              key={f.label}
              className="home-foodtype"
              style={{ '--ft-bg': f.bg }}
              onClick={() => navigate('/bulk-orders')}
            >
              <span className="home-foodtype__emoji">{f.emoji}</span>
              <span className="home-foodtype__label">{f.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Bulk Orders CTA card ───────────────────────────────────────── */}
      <section className="home-section">
        <div className="home-bulk-cta" onClick={() => navigate('/bulk-orders')}>
          <div className="home-bulk-cta__text">
            <p className="home-bulk-cta__eyebrow">NEW</p>
            <h3 className="home-bulk-cta__title">Order for your gathering</h3>
            <p className="home-bulk-cta__sub">Food for 10–50 people from one restaurant</p>
            <span className="home-bulk-cta__btn">Order now</span>
          </div>
          <div className="home-bulk-cta__art">🍽️</div>
        </div>
      </section>

      {/* Spacer for bottom nav */}
      <div style={{ height: 72 }} />

      {/* ── F. Bottom tab bar ─────────────────────────────────────────── */}
      <nav className="home-bottomnav" aria-label="Bottom navigation">
        <button className="home-bottomnav__tab home-bottomnav__tab--active">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M3 12L12 3l9 9v9a1 1 0 01-1 1H15v-5H9v5H4a1 1 0 01-1-1v-9z"
              fill="#FC8019" stroke="#FC8019" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
          <span>Home</span>
        </button>
        <button className="home-bottomnav__tab" onClick={() => navigate('/bulk-orders')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#93959F" strokeWidth="2"/>
            <path d="M16.5 16.5L21 21" stroke="#93959F" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span>Search</span>
        </button>
        <button className="home-bottomnav__tab" onClick={() => navigate('/cart')}>
          <div style={{ position: 'relative', display: 'inline-flex' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#93959F" strokeWidth="2" strokeLinejoin="round"/>
              <line x1="3" y1="6" x2="21" y2="6" stroke="#93959F" strokeWidth="2"/>
              <path d="M16 10a4 4 0 01-8 0" stroke="#93959F" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {totalItems > 0 && (
              <span className="home-bottomnav__badge">{totalItems}</span>
            )}
          </div>
          <span>Cart</span>
        </button>
        <button className="home-bottomnav__tab">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="4" stroke="#93959F" strokeWidth="2"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#93959F" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span>Profile</span>
        </button>
      </nav>

    </div>
  )
}
