/**
 * Sample restaurant data for the Swiggy Bulk Orders prototype.
 * All restaurants accept bulk orders (10–50 people).
 */

export const restaurants = [
  {
    id: 1,
    name: "Paradise Biryani",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop",
    cuisine: "Biryani",
    rating: 4.5,
    deliveryTime: "60–75 min",
    bulkDiscount: true,
    minPeople: 10,
    maxPeople: 50,
    menu: [
      { id: 101, name: "Chicken Biryani (Full)", description: "Aromatic basmati rice with tender chicken pieces", price: 450, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop", isVeg: false },
      { id: 102, name: "Mutton Biryani (Full)", description: "Slow-cooked mutton with fragrant spices", price: 550, image: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=300&auto=format&fit=crop", isVeg: false },
      { id: 103, name: "Veg Biryani (Full)", description: "Seasonal vegetables with saffron-infused rice", price: 350, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop", isVeg: true },
      { id: 104, name: "Raita (Large)", description: "Chilled yoghurt with cucumber and spices", price: 120, image: "https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=300&auto=format&fit=crop", isVeg: true },
      { id: 105, name: "Mirchi Ka Salan", description: "Spicy green chilli curry – the classic biryani side", price: 150, image: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300&auto=format&fit=crop", isVeg: true },
    ],
  },
  {
    id: 2,
    name: "Barbeque Nation",
    image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600&auto=format&fit=crop",
    cuisine: "BBQ / Grills",
    rating: 4.3,
    deliveryTime: "75–90 min",
    bulkDiscount: true,
    minPeople: 10,
    maxPeople: 50,
    menu: [
      { id: 201, name: "BBQ Chicken Platter", description: "Grilled chicken drumsticks with house marinade", price: 600, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=300&auto=format&fit=crop", isVeg: false },
      { id: 202, name: "Paneer Tikka Platter", description: "Smoky cottage cheese with bell peppers and onions", price: 480, image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&auto=format&fit=crop", isVeg: true },
      { id: 203, name: "Seekh Kebab (12 pcs)", description: "Minced lamb kebabs with fresh herbs", price: 520, image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=300&auto=format&fit=crop", isVeg: false },
      { id: 204, name: "Garlic Naan (10 pcs)", description: "Soft naan brushed with garlic butter", price: 200, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&auto=format&fit=crop", isVeg: true },
    ],
  },
  {
    id: 3,
    name: "Saravana Bhavan",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
    cuisine: "South Indian",
    rating: 4.6,
    deliveryTime: "50–65 min",
    bulkDiscount: true,
    minPeople: 10,
    maxPeople: 50,
    menu: [
      { id: 301, name: "Mini Meals (per plate)", description: "Rice, sambar, rasam, 3 curries, papad, pickle", price: 180, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop", isVeg: true },
      { id: 302, name: "Ghee Pongal (per portion)", description: "Creamy rice and lentil dish tempered with ghee", price: 120, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&auto=format&fit=crop", isVeg: true },
      { id: 303, name: "Masala Dosa (per piece)", description: "Crispy dosa with spiced potato filling and chutneys", price: 90, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&auto=format&fit=crop", isVeg: true },
      { id: 304, name: "Filter Coffee (per cup)", description: "Traditional South Indian drip coffee", price: 40, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&auto=format&fit=crop", isVeg: true },
    ],
  },
  {
    id: 4,
    name: "Domino's Party Pack",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop",
    cuisine: "Pizza",
    rating: 4.1,
    deliveryTime: "45–60 min",
    bulkDiscount: true,
    minPeople: 10,
    maxPeople: 50,
    menu: [
      { id: 401, name: "Large Margherita Pizza", description: "Classic tomato sauce with mozzarella", price: 320, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop", isVeg: true },
      { id: 402, name: "Large Pepperoni Pizza", description: "Loaded with pepperoni and cheese", price: 420, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&auto=format&fit=crop", isVeg: false },
      { id: 403, name: "Pasta Arabiata (serves 2)", description: "Penne in spicy tomato basil sauce", price: 220, image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=300&auto=format&fit=crop", isVeg: true },
      { id: 404, name: "Choco Lava Cake (4 pcs)", description: "Warm chocolate cake with molten centre", price: 180, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300&auto=format&fit=crop", isVeg: true },
    ],
  },
];

export default restaurants;
