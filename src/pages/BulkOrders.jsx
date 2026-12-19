/**
 * BulkOrders page – /bulk-orders
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Entry point for the bulk-orders experience.
 * Renders the guest-count selector + restaurant listing.
 *
 * NOTE FOR KEERTHANA:
 *   If you take over restaurant listing, you can replace BulkOrdersLanding
 *   with your own component. Keep the GuestCountContext wrapper in App.jsx
 *   and preserve the /bulk-orders route.
 */
import React from 'react'
import BulkOrdersLanding from '../features/ordering/BulkOrdersLanding'

export default function BulkOrders() {
  return <BulkOrdersLanding />
}
