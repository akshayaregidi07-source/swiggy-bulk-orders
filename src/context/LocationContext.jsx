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

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      return Promise.reject(new Error('Geolocation is not supported by this browser'))
    }
    setRequesting(true)
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = {
            lat:    pos.coords.latitude,
            lng:    pos.coords.longitude,
            label:  `My Location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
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
