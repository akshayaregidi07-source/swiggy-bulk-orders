/**
 * SHARED RESTAURANT DATA
 * ──────────────────────
 * This file is the single source of truth for restaurant and menu data.
 *
 * TEAM INTEGRATION NOTES:
 *
 *  Keerthana (Restaurant Discovery)
 *    – Use `restaurants` array for listing cards on the BulkOrders page.
 *    – Fields used: id, name, cuisine, rating, deliveryTime, minPeople,
 *      maxPeople, bulkDiscount, image, address, description.
 *
 *  Akshaya (Bulk Ordering & Cart)
 *    – Uses the full object including `menu[]` to render the menu page.
 *    – getRestaurantById(id) is a convenience helper.
 *
 *  Likitha (Bulk Discounts)
 *    – Use `discountSlabs` exported below for the authoritative slab config.
 *    – Cart subtotal is supplied by CartContext; apply slabs to that value.
 *    – pricing.js DISCOUNT_SLABS mirrors these values.
 *
 *  Yasasvi (Checkout & Scheduling)
 *    – Read cart + restaurantId from CartContext (see src/context/CartContext.jsx).
 *    – Use restaurant name/address for the order summary display.
 *
 * FOOD ITEM SCHEMA:
 * {
 *   id: number,
 *   name: string,
 *   description: string,
 *   price: number,          // in INR, per serving / per piece
 *   image: string,          // URL (Unsplash CDN – no API key required)
 *   category: string,
 *   isVeg: boolean,
 *   isPopular: boolean,
 *   servingSize: string,    // e.g. "Serves 1", "Half kg"
 * }
 */

// ─── Discount slabs (Likitha's module reads these) ──────────────────────────
// These are the authoritative slabs. pricing.js mirrors them.
export const discountSlabs = [
  { minPeople: 10, maxPeople: 19, discountPercent: 5  },
  { minPeople: 20, maxPeople: 29, discountPercent: 10 },
  { minPeople: 30, maxPeople: 39, discountPercent: 15 },
  { minPeople: 40, maxPeople: 50, discountPercent: 20 },
]

// ─── Restaurant data ─────────────────────────────────────────────────────────
export const restaurants = [
  {
    id: 1,
    name: 'Paradise Biryani',
    cuisine: 'Biryani, Mughlai',
    rating: 4.5,
    deliveryTime: '45–60 min',
    minPeople: 10,
    maxPeople: 50,
    bulkDiscount: true,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop',
    address: 'Secunderabad, Hyderabad',
    description:
      "Hyderabad's legendary biryani destination. Slow-cooked dum biryani with premium basmati rice and hand-ground spices since 1953.",
    menu: [
      {
        id: 101,
        name: 'Chicken Dum Biryani',
        description:
          'Slow-cooked dum biryani with tender chicken, saffron-infused basmati rice and caramelised onions.',
        price: 320,
        image:
          'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop',
        category: 'Biryani',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 102,
        name: 'Mutton Dum Biryani',
        description:
          'Tender mutton pieces cooked overnight with aromatic spices and aged basmati rice.',
        price: 420,
        image:
          'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&auto=format&fit=crop',
        category: 'Biryani',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 103,
        name: 'Veg Dum Biryani',
        description:
          'Fresh seasonal vegetables and paneer slow-cooked with fragrant basmati rice and whole spices.',
        price: 240,
        image:
          'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&auto=format&fit=crop',
        category: 'Biryani',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 1',
      },
      {
        id: 104,
        name: 'Chicken 65',
        description:
          'Crispy deep-fried chicken tossed with curry leaves, dried red chillies and tangy yoghurt marinade.',
        price: 280,
        image:
          'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=400&auto=format&fit=crop',
        category: 'Starters',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1–2',
      },
      {
        id: 105,
        name: 'Mirchi Ka Salan',
        description:
          'Traditional Hyderabadi side dish of green chillies in a rich peanut and sesame gravy.',
        price: 120,
        image:
          'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&auto=format&fit=crop',
        category: 'Sides',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 2',
      },
      {
        id: 106,
        name: 'Raita',
        description:
          'Chilled yoghurt with grated cucumber, roasted cumin and fresh coriander.',
        price: 60,
        image:
          'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&auto=format&fit=crop',
        category: 'Sides',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 2',
      },
      {
        id: 107,
        name: 'Double Ka Meetha',
        description:
          'Classic Hyderabadi bread pudding with condensed milk, dry fruits and rose water.',
        price: 150,
        image:
          'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&auto=format&fit=crop',
        category: 'Desserts',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 1',
      },
    ],
  },
  {
    id: 2,
    name: 'Punjabi Dhaba',
    cuisine: 'North Indian, Punjabi',
    rating: 4.3,
    deliveryTime: '40–55 min',
    minPeople: 10,
    maxPeople: 50,
    bulkDiscount: true,
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop',
    address: 'Banjara Hills, Hyderabad',
    description:
      'Authentic Punjabi flavours from the heart of Delhi. Rich curries, tandoor breads and creamy dals prepared in traditional clay pots.',
    menu: [
      {
        id: 201,
        name: 'Butter Chicken',
        description:
          'Tender chicken in a velvety tomato-cream sauce with aromatic spices. The definitive North Indian comfort dish.',
        price: 350,
        image:
          'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&auto=format&fit=crop',
        category: 'Main Course',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 202,
        name: 'Dal Makhani',
        description:
          'Black lentils simmered overnight with butter, cream and whole spices. A Punjabi staple.',
        price: 240,
        image:
          'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop',
        category: 'Main Course',
        isVeg: true,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 203,
        name: 'Paneer Butter Masala',
        description:
          'Soft cottage cheese cubes in a rich buttery tomato gravy with cashew paste and dried fenugreek.',
        price: 300,
        image:
          'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&auto=format&fit=crop',
        category: 'Main Course',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 1',
      },
      {
        id: 204,
        name: 'Garlic Naan',
        description:
          'Soft leavened bread brushed with garlic butter and baked in a clay tandoor oven.',
        price: 60,
        image:
          'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&auto=format&fit=crop',
        category: 'Breads',
        isVeg: true,
        isPopular: true,
        servingSize: 'Per piece',
      },
      {
        id: 205,
        name: 'Chicken Tikka',
        description:
          'Boneless chicken marinated in spiced yoghurt and grilled in a tandoor until perfectly charred.',
        price: 320,
        image:
          'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&auto=format&fit=crop',
        category: 'Starters',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1–2',
      },
      {
        id: 206,
        name: 'Gulab Jamun',
        description:
          'Soft milk-solid dumplings soaked in rose-flavoured sugar syrup. Served warm.',
        price: 100,
        image:
          'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop',
        category: 'Desserts',
        isVeg: true,
        isPopular: false,
        servingSize: '2 pieces',
      },
    ],
  },
  {
    id: 3,
    name: 'Dakshin Express',
    cuisine: 'South Indian, Tamil',
    rating: 4.4,
    deliveryTime: '35–50 min',
    minPeople: 10,
    maxPeople: 50,
    bulkDiscount: true,
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&auto=format&fit=crop',
    address: 'Jubilee Hills, Hyderabad',
    description:
      'Authentic South Indian meals served on a banana leaf. Traditional recipes passed down three generations.',
    menu: [
      {
        id: 301,
        name: 'Masala Dosa',
        description:
          'Crispy fermented rice and lentil crepe filled with spiced potato bhaji. Served with coconut chutney and sambar.',
        price: 180,
        image:
          'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&auto=format&fit=crop',
        category: 'Breakfast',
        isVeg: true,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 302,
        name: 'Chettinad Chicken Curry',
        description:
          'Bold and aromatic chicken curry from the Chettinad region, cooked with freshly ground spices.',
        price: 360,
        image:
          'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&auto=format&fit=crop',
        category: 'Main Course',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 303,
        name: 'Idli Sambar (6 pieces)',
        description:
          'Steamed rice and lentil cakes served with piping hot sambar and three varieties of chutney.',
        price: 140,
        image:
          'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop',
        category: 'Breakfast',
        isVeg: true,
        isPopular: false,
        servingSize: '6 pieces',
      },
      {
        id: 304,
        name: 'Veg Meals',
        description:
          'Complete South Indian thali: rice, rasam, sambar, two vegetable curries, papad and pickle.',
        price: 220,
        image:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop',
        category: 'Meals',
        isVeg: true,
        isPopular: true,
        servingSize: 'Serves 1',
      },
      {
        id: 305,
        name: 'Prawn Biryani',
        description:
          'Juicy prawns cooked with spiced basmati rice, fried onions and fresh mint. A coastal speciality.',
        price: 380,
        image:
          'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop',
        category: 'Biryani',
        isVeg: false,
        isPopular: false,
        servingSize: 'Serves 1',
      },
      {
        id: 306,
        name: 'Payasam',
        description:
          'Vermicelli cooked in milk with cardamom, cashews and raisins. A festive South Indian dessert.',
        price: 110,
        image:
          'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&auto=format&fit=crop',
        category: 'Desserts',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 1',
      },
    ],
  },
  {
    id: 4,
    name: "Domino's Party Pack",
    cuisine: 'Pizza, Italian',
    rating: 4.1,
    deliveryTime: '45–60 min',
    minPeople: 10,
    maxPeople: 50,
    bulkDiscount: true,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop',
    address: 'Madhapur, Hyderabad',
    description:
      'Party-sized pizzas and sides for every gathering. Order multiple large pizzas and share the joy.',
    menu: [
      {
        id: 401,
        name: 'Large Margherita Pizza',
        description: 'Classic tomato sauce with fresh mozzarella and basil.',
        price: 320,
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop',
        category: 'Pizza',
        isVeg: true,
        isPopular: true,
        servingSize: 'Serves 2–3',
      },
      {
        id: 402,
        name: 'Large Pepperoni Pizza',
        description: 'Generously loaded with pepperoni and double cheese.',
        price: 420,
        image:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop',
        category: 'Pizza',
        isVeg: false,
        isPopular: true,
        servingSize: 'Serves 2–3',
      },
      {
        id: 403,
        name: 'Pasta Arabiata',
        description: 'Penne in a spicy tomato basil sauce with fresh herbs.',
        price: 220,
        image:
          'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400&auto=format&fit=crop',
        category: 'Pasta',
        isVeg: true,
        isPopular: false,
        servingSize: 'Serves 2',
      },
      {
        id: 404,
        name: 'Choco Lava Cake (4 pcs)',
        description: 'Warm chocolate cake with a gooey molten centre.',
        price: 180,
        image:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop',
        category: 'Desserts',
        isVeg: true,
        isPopular: false,
        servingSize: '4 pieces',
      },
    ],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function getRestaurantById(id) {
  return restaurants.find((r) => r.id === Number(id)) || null
}

export default restaurants
