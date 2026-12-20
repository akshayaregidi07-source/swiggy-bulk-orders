/**
 * sampleDataFallback.js
 * Returns structured assistant results using the existing sample restaurant data
 * when Swiggy MCP is unavailable (not authenticated, network error, etc.).
 *
 * The response shape matches the live MCP result shape so the frontend
 * assistant UI works identically regardless of the data source.
 */

// Inline sample data (mirrors src/data/restaurants.js without importing from frontend)
const SAMPLE_RESTAURANTS = [
  {
    id: 'sample-1',
    name: 'Paradise Biryani',
    cuisines: ['Biryani', 'Mughlai'],
    avgRating: 4.5,
    deliveryTimeRange: '45–60 min',
    areaName: 'Secunderabad, Hyderabad',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop',
    availabilityStatus: 'OPEN',
    offer: 'Bulk Discount Available',
    costForTwo: '₹600 for two',
    isSampleData: true,
  },
  {
    id: 'sample-2',
    name: 'Punjabi Dhaba',
    cuisines: ['North Indian', 'Punjabi'],
    avgRating: 4.3,
    deliveryTimeRange: '40–55 min',
    areaName: 'Banjara Hills, Hyderabad',
    imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop',
    availabilityStatus: 'OPEN',
    offer: 'Bulk Discount Available',
    costForTwo: '₹700 for two',
    isSampleData: true,
  },
  {
    id: 'sample-3',
    name: 'Dakshin Express',
    cuisines: ['South Indian', 'Tamil'],
    avgRating: 4.4,
    deliveryTimeRange: '35–50 min',
    areaName: 'Jubilee Hills, Hyderabad',
    imageUrl: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&auto=format&fit=crop',
    availabilityStatus: 'OPEN',
    offer: 'Bulk Discount Available',
    costForTwo: '₹500 for two',
    isSampleData: true,
  },
]

const SAMPLE_MENUS = {
  'sample-1': [
    { name: 'Chicken Dum Biryani', price: 320, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop' },
    { name: 'Mutton Dum Biryani', price: 420, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&auto=format&fit=crop' },
    { name: 'Veg Dum Biryani', price: 240, isVeg: true, isBestseller: false, imageUrl: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&auto=format&fit=crop' },
    { name: 'Chicken 65', price: 280, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=400&auto=format&fit=crop' },
  ],
  'sample-2': [
    { name: 'Butter Chicken', price: 350, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&auto=format&fit=crop' },
    { name: 'Dal Makhani', price: 240, isVeg: true, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop' },
    { name: 'Paneer Butter Masala', price: 300, isVeg: true, isBestseller: false, imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&auto=format&fit=crop' },
    { name: 'Chicken Tikka', price: 320, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&auto=format&fit=crop' },
  ],
  'sample-3': [
    { name: 'Masala Dosa', price: 180, isVeg: true, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&auto=format&fit=crop' },
    { name: 'Chettinad Chicken Curry', price: 360, isVeg: false, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&auto=format&fit=crop' },
    { name: 'Veg Meals', price: 220, isVeg: true, isBestseller: true, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop' },
    { name: 'Prawn Biryani', price: 380, isVeg: false, isBestseller: false, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop' },
  ],
}

/**
 * Returns fallback assistant results for a given cuisine query.
 * Filters restaurants by cuisine keyword match; returns all three if no match.
 */
export function getSampleFallback(parsedQuery) {
  const { cuisineQuery, vegPreference } = parsedQuery
  const q = (cuisineQuery || '').toLowerCase()

  // Simple cuisine relevance filter
  const scored = SAMPLE_RESTAURANTS.map((r) => {
    const cuisineText = r.cuisines.join(' ').toLowerCase()
    const score = cuisineText.includes(q) || r.name.toLowerCase().includes(q) ? 2
      : q.includes('biryani') && r.id === 'sample-1' ? 2
      : q.includes('north indian') || q.includes('punjabi') ? (r.id === 'sample-2' ? 2 : 0)
      : q.includes('south indian') || q.includes('dosa') ? (r.id === 'sample-3' ? 2 : 0)
      : 1
    return { ...r, _score: score }
  }).sort((a, b) => b._score - a._score)

  // Apply veg filter to highlight items
  const restaurants = scored.map((r) => {
    const allItems = SAMPLE_MENUS[r.id] || []
    const items = vegPreference === 'veg'
      ? allItems.filter(i => i.isVeg)
      : allItems

    return {
      ...r,
      highlightedItems: items.slice(0, 3),
    }
  })

  return {
    source: 'sample',
    restaurants,
    query: parsedQuery.cuisineQuery,
    location: parsedQuery.locationName,
  }
}
