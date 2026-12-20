/**
 * LocationContext
 * Manages the customer's delivery location used for restaurant search + ETA.
 *
 * Uses useDeliveryLocation (not useLocation) to avoid clash with react-router-dom.
 *
 * Sources:
 *  'default'  — Jubilee Hills, Hyderabad (shown transparently to the user)
 *  'browser'  — GPS coordinates from navigator.geolocation
 *  'manual'   — coordinates entered or selected by the user
 */
import React, { createContext, useContext, useState, useCallback } from 'react'

export const DEFAULT_LOCATION = {
  lat:    17.4319,
  lng:    78.4482,
  label:  'Jubilee Hills, Hyderabad',
  source: 'default',
}

const LocationContext = createContext(null)

export function LocationProvider({ children }) {
  const [location, setLocationState]   = useState(DEFAULT_LOCATION)
  const [requesting, setRequesting]    = useState(false)

  /**
   * Reverse-geocode a lat/lng using the free Nominatim API (no API key needed).
   * Returns a readable label such as "Jubilee Hills, Hyderabad".
   * Falls back to a friendly message on failure — never shows raw coordinates.
   */
  async function reverseGeocode(lat, lng) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en', 'User-Agent': 'swiggy-bulk-orders-app' },
      })
      if (!res.ok) return 'Detected Location'
      const data = await res.json()
      const a = data.address || {}
      // Prefer the most specific neighbourhood-level field, then fall back to wider areas.
      const locality =
        a.neighbourhood ||
        a.suburb ||
        a.quarter ||
        a.city_district ||
        a.residential ||
        a.village ||
        a.town ||
        a.municipality ||
        ''
      const city =
        a.city ||
        a.town ||
        a.village ||
        a.county ||
        a.state_district ||
        ''
      if (locality && city && locality !== city) return `${locality}, ${city}`
      if (city) return city
      if (locality) return locality
      return data.display_name?.split(',').slice(0, 2).join(',').trim() || 'Detected Location'
    } catch {
      return 'Detected Location'
    }
  }

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      return Promise.reject(new Error('Geolocation is not supported by this browser'))
    }
    setRequesting(true)
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords
          // Resolve the human-readable name before updating state so the label
          // is never shown as raw coordinates, even briefly.
          const label = await reverseGeocode(latitude, longitude)
          const loc = {
            lat:    latitude,
            lng:    longitude,
            label,
            source: 'browser',
          }
          setLocationState(loc)
          setRequesting(false)
          resolve(loc)
        },
        (err) => {
          setRequesting(false)
          reject(err)
        },
        { timeout: 10000, maximumAge: 60000 }
      )
    })
  }, [])

  const setManualLocation = useCallback((lat, lng, label) => {
    setLocationState({
      lat:    Number(lat),
      lng:    Number(lng),
      label:  label || `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`,
      source: 'manual',
    })
  }, [])

  const resetToDefault = useCallback(() => {
    setLocationState(DEFAULT_LOCATION)
  }, [])

  return (
    <LocationContext.Provider value={{
      location,
      requesting,
      requestGeolocation,
      setManualLocation,
      resetToDefault,
    }}>
      {children}
    </LocationContext.Provider>
  )
}

export function useDeliveryLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error('useDeliveryLocation must be used inside <LocationProvider>')
  return ctx
}
