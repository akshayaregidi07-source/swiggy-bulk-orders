/**
 * MenuPage – route wrapper for /menu/:restaurantId
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Two cases:
 *  1. Static restaurant (ID 1, 2, 3)        → looks up local data, renders Menu component.
 *  2. Live MCP restaurant (string ID like "800956")
 *       a. Navigated from AssistantPanel with router state → LiveMenuPage + rich header data
 *       b. Direct URL navigation with no state  → LiveMenuPage + minimal header
 *
 * Does NOT show "Restaurant not found" just because an ID isn't in static data.
 */
import React, { useState, useEffect } from 'react'
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom'
import { getRestaurantById } from '../data/restaurants'
import Menu from '../features/ordering/Menu'
import { useCart } from '../context/CartContext'
import { useGuestCount } from '../context/GuestCountContext'
import { ChevronLeft, Star, Clock, Users, ShoppingCart } from 'lucide-react'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

// ─── Veg / non-veg indicator ─────────────────────────────────────────────────
function VegDot({ isVeg }) {
  const color = isVeg ? '#267E3E' : '#C53030'
  return (
    <span style={{
      width: 14, height: 14, border: `2px solid ${color}`,
      borderRadius: 2, flexShrink: 0, display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
    </span>
  )
}

// ─── ADD / quantity controls for a single item ───────────────────────────────
function ItemControls({ item, restaurantId }) {
  const { cartItems, addToCart, updateQuantity } = useCart()
  const entry = cartItems.find(c => c.id === item.id)
  const qty = entry?.quantity || 0

  function handleAdd() {
    addToCart({
      id: item.id, name: item.name, price: item.price,
      image: item.image || '', isVeg: item.isVeg,
    }, restaurantId, 1)
  }

  if (qty === 0) {
    return (
      <button
        onClick={handleAdd}
        style={{
          position: 'absolute', bottom: -12, left: '50%',
          transform: 'translateX(-50%)',
          background: '#fff', color: '#FC8019',
          border: '1.5px solid #FC8019', borderRadius: 6,
          padding: '4px 18px', fontWeight: 700,
          fontSize: '0.82rem', cursor: 'pointer',
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        }}
      >
        ADD
      </button>
    )
  }

  return (
    <div style={{
      position: 'absolute', bottom: -12, left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', alignItems: 'center', gap: 10,
      background: '#FC8019', borderRadius: 6,
      padding: '4px 10px',
      boxShadow: '0 2px 8px rgba(252,128,25,0.35)',
    }}>
      <button
        onClick={() => updateQuantity(item.id, qty - 1)}
        style={{
          background: 'none', border: 'none', color: '#fff',
          fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer',
          padding: 0, lineHeight: 1,
        }}
      >−</button>
      <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.85rem', minWidth: 14, textAlign: 'center' }}>
        {qty}
      </span>
      <button
        onClick={handleAdd}
        style={{
          background: 'none', border: 'none', color: '#fff',
          fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer',
          padding: 0, lineHeight: 1,
        }}
      >+</button>
    </div>
  )
}

// ─── Fallback ADD controls (no image) ────────────────────────────────────────
function ItemControlsInline({ item, restaurantId }) {
  const { cartItems, addToCart, updateQuantity } = useCart()
  const entry = cartItems.find(c => c.id === item.id)
  const qty = entry?.quantity || 0

  if (qty === 0) {
    return (
      <button
        onClick={() => addToCart({
          id: item.id, name: item.name, price: item.price,
          image: '', isVeg: item.isVeg,
        }, restaurantId, 1)}
        style={{
          background: '#fff', color: '#FC8019',
          border: '1.5px solid #FC8019', borderRadius: 6,
          padding: '5px 20px', fontWeight: 700,
          fontSize: '0.82rem', cursor: 'pointer', flexShrink: 0,
        }}
      >
        ADD
      </button>
    )
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: '#FC8019', borderRadius: 6, padding: '5px 10px', flexShrink: 0,
    }}>
      <button onClick={() => updateQuantity(item.id, qty - 1)}
        style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer', padding: 0 }}>
        −
      </button>
      <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.85rem', minWidth: 14, textAlign: 'center' }}>{qty}</span>
      <button onClick={() => addToCart({
        id: item.id, name: item.name, price: item.price, image: '', isVeg: item.isVeg,
      }, restaurantId, 1)}
        style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer', padding: 0 }}>
        +
      </button>
    </div>
  )
}

// ─── Live MCP menu page ───────────────────────────────────────────────────────
function LiveMenuPage({ restaurant }) {
  const navigate = useNavigate()
  const { getTotalItems, getCartSubtotal } = useCart()
  const { guestCount } = useGuestCount()

  const [menu, setMenu] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const totalItems = getTotalItems()

  useEffect(() => {
    let cancelled = false
    async function fetchMenu() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/mcp/restaurant-menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            restaurantId: restaurant.id,
          }),
        })
        const json = await res.json()
        if (cancelled) return
        if (json.success) {
          setMenu(json.data)
        } else {
          setError(json.error || 'Failed to load menu')
        }
      } catch (err) {
        if (!cancelled) setError('Could not reach the backend. Make sure the server is running on port 3001.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchMenu()
    return () => { cancelled = true }
  }, [restaurant.id])

  // Normalise MCP menu into category groups regardless of response shape
  function getCategories() {
    if (!menu) return []
    // Swiggy MCP can return: { categories: [...] } or { menu: { categories: [...] } }
    const raw = menu.categories || menu.menu?.categories || []
    return raw
      .map(cat => ({
        // Swiggy MCP uses 'title'; older/sample data may use 'name' or 'categoryName'
        name: cat.title || cat.name || cat.categoryName || 'Menu',
        items: (
          cat.items ||
          cat.subcategories?.flatMap(s => s.items || []) ||
          []
        ).map(item => ({
          id:          item.id || item.itemId || item.name,
          name:        item.name,
          description: item.description || '',
          price:       item.price || item.defaultPrice || 0,
          image:       item.imageUrl || item.image || '',
          isVeg:       item.isVeg ?? false,
          isPopular:   item.isBestseller ?? item.isPopular ?? false,
        }))
      }))
      .filter(cat => cat.items.length > 0)
  }

  const cuisines = Array.isArray(restaurant.cuisines)
    ? restaurant.cuisines.join(', ')
    : restaurant.cuisines || ''
  const rating = restaurant.avgRating ? Number(restaurant.avgRating).toFixed(1) : null
  const categories = getCategories()

  return (
    <div style={{ minHeight: '100vh', background: '#F7F7F7' }}>

      {/* ── Sticky nav bar ─────────────────────────────────────────────── */}
      <nav style={{
        background: '#1C1C2E', padding: '12px 20px', display: 'flex',
        alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}>
        <button onClick={() => navigate(-1)} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', padding: 4,
        }}>
          <ChevronLeft size={22} color="#fff" />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: '1rem',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {restaurant.name || 'Restaurant'}
          </div>
          {cuisines && (
            <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.78rem' }}>{cuisines}</div>
          )}
        </div>
        <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <ShoppingCart size={22} color="#fff" />
          {totalItems > 0 && (
            <span style={{
              position: 'absolute', top: -8, right: -8, background: '#FC8019',
              color: '#fff', borderRadius: '50%', width: 18, height: 18,
              fontSize: '0.65rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{totalItems}</span>
          )}
        </Link>
      </nav>

      {/* ── Hero banner ────────────────────────────────────────────────── */}
      {restaurant.imageUrl ? (
        <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
          <img src={restaurant.imageUrl} alt={restaurant.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(28,28,46,0.85) 0%, transparent 60%)',
          }} />
          <div style={{ position: 'absolute', bottom: 16, left: 20, color: '#fff' }}>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{restaurant.name}</h1>
            <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: '0.82rem', alignItems: 'center' }}>
              {rating && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Star size={13} fill="#FC8019" color="#FC8019" />
                  <span style={{ color: '#FC8019', fontWeight: 700 }}>{rating}</span>
                </span>
              )}
              {restaurant.deliveryTimeRange && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.85)' }}>
                  <Clock size={13} />
                  {restaurant.deliveryTimeRange}
                </span>
              )}
              {restaurant.areaName && (
                <span style={{ color: 'rgba(255,255,255,0.75)' }}>{restaurant.areaName}</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ background: '#1C1C2E', padding: '20px 20px 24px' }}>
          <h1 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>
            {restaurant.name || 'Restaurant'}
          </h1>
          {(rating || restaurant.areaName) && (
            <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: '0.82rem' }}>
              {rating && (
                <span style={{ color: '#FC8019', fontWeight: 600 }}>★ {rating}</span>
              )}
              {restaurant.areaName && (
                <span style={{ color: 'rgba(255,255,255,0.65)' }}>{restaurant.areaName}</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Guest count + live badge ────────────────────────────────────── */}
      <div style={{
        background: '#fff', padding: '10px 20px', display: 'flex',
        alignItems: 'center', gap: 8, borderBottom: '1px solid #E9E9EB',
        fontSize: '0.84rem',
      }}>
        <Users size={14} color="#FC8019" />
        <span style={{ color: '#282C3F', flex: 1 }}>
          Ordering for <strong style={{ color: '#FC8019' }}>{guestCount} people</strong>
        </span>
        <span style={{
          background: '#FFF3E0', color: '#FC8019', fontSize: '0.72rem',
          fontWeight: 600, padding: '2px 8px', borderRadius: 4,
        }}>
          ● Live Swiggy Menu
        </span>
      </div>

      {/* ── Menu content ───────────────────────────────────────────────── */}
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '20px 16px 80px' }}>

        {loading && (
          <div style={{ textAlign: 'center', padding: '56px 0', color: '#686b78' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 14 }}>🍽️</div>
            <p style={{ fontWeight: 500 }}>Loading menu from Swiggy…</p>
          </div>
        )}

        {error && (
          <div style={{
            background: '#FFF3E0', border: '1px solid #FC8019',
            borderRadius: 10, padding: '24px', textAlign: 'center',
          }}>
            <p style={{ fontWeight: 700, color: '#282C3F', marginBottom: 8 }}>
              Could not load live menu
            </p>
            <p style={{ color: '#686b78', fontSize: '0.88rem', marginBottom: 16 }}>{error}</p>
            <button onClick={() => window.location.reload()} style={{
              background: '#FC8019', color: '#fff', border: 'none', borderRadius: 8,
              padding: '8px 20px', fontWeight: 700, cursor: 'pointer',
            }}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          categories.length === 0 ? (
            <p style={{ color: '#686b78', textAlign: 'center', padding: '40px 0' }}>
              No menu items available for this restaurant right now.
            </p>
          ) : (
            categories.map(cat => (
              <section key={cat.name} style={{ marginBottom: 32 }}>
                <h2 style={{
                  fontSize: '1rem', fontWeight: 700, color: '#282C3F',
                  padding: '14px 0 10px', borderBottom: '2px solid #E9E9EB',
                  marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {cat.name}
                  <span style={{ color: '#93959F', fontWeight: 400, fontSize: '0.82rem' }}>
                    ({cat.items.length})
                  </span>
                </h2>

                {cat.items.map(item => (
                  <div key={item.id} style={{
                    display: 'flex', gap: 16, padding: '16px 0',
                    borderBottom: '1px solid #F7F7F7', alignItems: 'flex-start',
                  }}>
                    {/* Text side */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <VegDot isVeg={item.isVeg} />
                        {item.isPopular && (
                          <span style={{
                            fontSize: '0.68rem', fontWeight: 700, color: '#FC8019',
                            background: '#FFF3E0', padding: '1px 6px', borderRadius: 3,
                          }}>
                            🔥 Popular
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#282C3F', margin: '0 0 4px' }}>
                        {item.name}
                      </h3>
                      {item.description && (
                        <p style={{ fontSize: '0.78rem', color: '#93959F', margin: '0 0 8px', lineHeight: 1.45 }}>
                          {item.description.length > 110
                            ? item.description.slice(0, 110) + '…'
                            : item.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                        <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#282C3F' }}>
                          {formatINR(item.price)}
                        </span>
                        {/* Controls shown inline when no image */}
                        {!item.image && (
                          <ItemControlsInline item={item} restaurantId={restaurant.id} />
                        )}
                      </div>
                    </div>

                    {/* Image + controls */}
                    {item.image && (
                      <div style={{ position: 'relative', flexShrink: 0, paddingBottom: 14 }}>
                        <img src={item.image} alt={item.name} style={{
                          width: 96, height: 96, objectFit: 'cover', borderRadius: 10,
                          display: 'block',
                        }} />
                        <ItemControls item={item} restaurantId={restaurant.id} />
                      </div>
                    )}
                  </div>
                ))}
              </section>
            ))
          )
        )}
      </div>

      {/* ── Floating cart bar ──────────────────────────────────────────── */}
      {totalItems > 0 && (
        <Link to="/cart" style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: '#FC8019', color: '#fff', borderRadius: 12,
          padding: '14px 32px', display: 'flex', alignItems: 'center',
          gap: 20, textDecoration: 'none',
          boxShadow: '0 4px 20px rgba(252,128,25,0.4)', fontWeight: 700, zIndex: 200,
          whiteSpace: 'nowrap',
        }}>
          <span style={{
            background: 'rgba(255,255,255,0.3)', borderRadius: 6,
            padding: '2px 8px', fontSize: '0.85rem',
          }}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </span>
          <span>View Cart</span>
          <span>{formatINR(getCartSubtotal())}</span>
        </Link>
      )}
    </div>
  )
}

// ─── Main MenuPage ────────────────────────────────────────────────────────────
export default function MenuPage() {
  const { restaurantId } = useParams()
  const location = useLocation()

  // Case 1: navigated from AssistantPanel with full restaurant data in router state
  const { mcpRestaurant } = location.state || {}
  if (mcpRestaurant) {
    return <LiveMenuPage restaurant={mcpRestaurant} />
  }

  // Case 2: static restaurant (numeric IDs 1–999 that exist in local data)
  const restaurant = getRestaurantById(restaurantId)
  if (restaurant) {
    return <Menu restaurant={restaurant} />
  }

  // Case 3: looks like a live MCP ID (longer / non-numeric) — direct URL navigation
  // Show LiveMenuPage with minimal data; it will fetch the full menu from the backend
  if (restaurantId && !/^\d{1,3}$/.test(restaurantId)) {
    return (
      <LiveMenuPage restaurant={{
        id: restaurantId,
        name: 'Restaurant',
        cuisines: '',
        imageUrl: '',
        avgRating: null,
        deliveryTimeRange: '',
        areaName: '',
      }} />
    )
  }

  // Case 4: genuinely unknown static ID
  return (
    <main style={{ padding: '80px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '1.75rem', color: '#282C3F', marginBottom: 12 }}>
        Restaurant not found
      </h1>
      <p style={{ color: '#686b78', marginBottom: 28 }}>
        No restaurant with ID <code>{restaurantId}</code> was found.
      </p>
      <Link to="/bulk-orders" style={{
        background: '#FC8019', color: '#fff', padding: '10px 28px',
        borderRadius: 8, fontWeight: 600, textDecoration: 'none',
      }}>
        ← Browse Restaurants
      </Link>
    </main>
  )
}
