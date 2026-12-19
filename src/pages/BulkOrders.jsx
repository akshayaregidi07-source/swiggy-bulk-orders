/**
 * BulkOrders page – /bulk-orders
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Entry point for the bulk-orders experience.
 * Renders the guest-count selector + restaurant listing.
 */
import React from 'react'
import BulkOrdersLanding from '../features/ordering/BulkOrdersLanding'

export default function BulkOrders() {
  return <BulkOrdersLanding />
}
