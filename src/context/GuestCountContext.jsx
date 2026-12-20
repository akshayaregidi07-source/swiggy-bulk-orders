/**
 * GuestCountContext
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Holds the number-of-people selection for a bulk order session.
 * Min: 10, Max: 50, Default: 10.
 *
 * TEAM INTEGRATION:
 *   import { useGuestCount } from '../context/GuestCountContext'
 *   const { guestCount, setGuestCount } = useGuestCount()
 *
 *   Likitha: read guestCount to determine which discount slab applies.
 *   Yasasvi: read guestCount for the order summary / confirmation.
 *
 * Guest count is intentionally separate from food item quantities.
 */
import React, { createContext, useContext, useState } from 'react'

export const GUEST_MIN = 10
export const GUEST_MAX = 50
export const GUEST_DEFAULT = 10

const GuestCountContext = createContext(null)

export function GuestCountProvider({ children }) {
  const [guestCount, setGuestCountRaw] = useState(GUEST_DEFAULT)

  function setGuestCount(n) {
    const clamped = Math.max(GUEST_MIN, Math.min(GUEST_MAX, Number(n)))
    setGuestCountRaw(clamped)
  }

  return (
    <GuestCountContext.Provider value={{ guestCount, setGuestCount }}>
      {children}
    </GuestCountContext.Provider>
  )
}

export function useGuestCount() {
  const ctx = useContext(GuestCountContext)
  if (!ctx) throw new Error('useGuestCount must be used inside <GuestCountProvider>')
  return ctx
}
