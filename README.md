# 🍽️ Swiggy Bulk Orders

### One Restaurant. Multiple Dishes. Bulk Savings. One Simple Checkout.

A proposed bulk food ordering feature for Swiggy that enables customers to conveniently order food for gatherings of 10–50 people from a single restaurant, with exclusive quantity-based discounts and scheduled delivery.

---

## 📌 Project Overview

Swiggy Bulk Orders is an interactive web application prototype designed to simplify food ordering for family gatherings, birthday parties, housewarming ceremonies, celebrations and other small events.

Currently, customers ordering food for larger gatherings often have to contact restaurants directly to negotiate bulk prices, check availability and coordinate delivery.

Our proposed solution introduces a dedicated **Bulk Orders** section within the Swiggy ecosystem, allowing customers to discover bulk-order-friendly restaurants, select multiple dishes, receive special discounts and schedule deliveries through a single, convenient checkout experience.

## 🎯 Problem Statement

Existing food delivery platforms primarily focus on individual and small-group orders. Ordering food for 10–50 people presents several challenges:

- No dedicated bulk-ordering experience.
- Lack of guaranteed quantity-based discounts.
- Difficulty finding restaurants that can fulfil large orders.
- Need to contact restaurants separately for bulk pricing.
- Challenges in coordinating advance preparation and delivery.
- Catering services may be expensive or unnecessary for smaller gatherings.

## 💡 Proposed Solution

Introduce a dedicated **Swiggy Bulk Orders** feature that allows customers to:

- Discover restaurants accepting bulk orders.
- Browse restaurant menus and select multiple dishes.
- Specify quantities according to their requirements.
- Receive discounts based on the number of people served.
- View transparent pricing and savings.
- Schedule deliveries in advance.
- Complete the entire order through a single checkout.

## ✨ Key Features

### 1. Restaurant Discovery
- Dedicated Bulk Orders section.
- Restaurant listings with ratings and cuisine information.
- Bulk-order eligibility and discount information.
- Restaurant search and cuisine filters.

### 2. Quantity-Based Ordering
- Browse restaurant menus.
- Select multiple food items.
- Increase or decrease item quantities.
- Add and remove items from the cart.
- Single-restaurant ordering experience.

### 3. Special Bulk Discounts

The proposed discount structure is:

| Number of People | Discount |
|:---:|:---:|
| 10–19 | 5% |
| 20–29 | 10% |
| 30–39 | 15% |
| 40–50 | 20% |

*These discount slabs are illustrative and subject to restaurant participation and approval.*

### 4. Transparent Pricing
- Original food bill.
- Applicable discount percentage.
- Discount amount.
- Final payable amount.
- Total customer savings.

### 5. Scheduled Delivery
- Advance delivery scheduling.
- Date selection.
- Preferred delivery time selection.
- Delivery address input.

### 6. Single Checkout
- One customer places and pays for the entire order.
- Consolidated order summary.
- Order confirmation with a generated demo order ID.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development environment |
| JavaScript (ES6+) | Application logic |
| HTML5 | Web structure |
| CSS3 | Styling and responsive design |
| React Router DOM | Page navigation |
| React Context API | Shared application state |
| LocalStorage | Cart and order persistence |
| Lucide React | Icons |
| Git | Version control |
| GitHub | Team collaboration |
| Vercel | Deployment |

## 👥 Team Members & Responsibilities

| Team Member | Module | Responsibility |
|---|---|---|
| Keerthana | Restaurant Discovery | Home page, restaurant listings, search and filters |
| Akshaya | Bulk Ordering | Food menu, quantity selection and cart management |
| Likitha | Bulk Discounts | Discount calculations, pricing and savings |
| Yasasvi | Checkout & Scheduling | Delivery scheduling, checkout and order confirmation |

### Git Branch Allocation

| Member | Branch |
|---|---|
| Keerthana | `feature/restaurant-discovery` |
| Akshaya | `feature/bulk-ordering` |
| Likitha | `feature/bulk-discounts` |
| Yasasvi | `feature/checkout-scheduling` |

## 📂 Project Structure

```text
swiggy-bulk-orders/
│
├── public/
│   └── images/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── features/
│   │   ├── restaurants/
│   │   ├── ordering/
│   │   ├── discounts/
│   │   └── scheduling/
│   │
│   ├── context/
│   ├── data/
│   ├── utils/
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── README.md
├── INSTRUCTIONS.md
├── package.json
└── .gitignore
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd swiggy-bulk-orders
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🌿 Git & GitHub Collaboration

This project follows a branch-based Git workflow.

Each team member develops their assigned module on an independent feature branch.

### Basic Git Workflow

```bash
# Check current branch
git branch

# Create and switch to your feature branch
git checkout -b feature/your-module

# Check modified files
git status

# Stage changes
git add .

# Commit changes
git commit -m "Describe your changes"

# Push your branch
git push -u origin feature/your-module
```

### Integration Process

1. Each member works on their assigned branch.
2. Completed work is pushed through the terminal.
3. A Pull Request is created on GitHub.
4. Changes are reviewed and tested.
5. Approved Pull Requests are merged into `main`.
6. The integrated application is tested before deployment.

**Important:** Direct pushes to the `main` branch are not permitted.

Refer to [INSTRUCTIONS.md](INSTRUCTIONS.md) for complete team development guidelines and work distribution.

## 🧪 Testing

Each module must be tested independently before integration.

The final application must be tested for:

- Restaurant discovery and navigation.
- Food selection and quantity management.
- Cart functionality.
- Bulk discount calculations.
- Pricing accuracy.
- Delivery scheduling.
- Checkout validation.
- Order confirmation.
- Responsive design.

## 🌐 Deployment

The completed prototype will be deployed using **Vercel**.

**Live Prototype:** To be updated after deployment.

## 📸 Screenshots

Application screenshots will be added here after the completion of the UI and integration.

<!-- Add screenshots here -->

## 🔮 Future Enhancements

- Real-time restaurant bulk-order availability.
- Restaurant-side bulk order management.
- Intelligent food quantity recommendations based on guest count.
- Real-time order tracking.
- Online payment gateway integration.
- Customer notifications.
- Restaurant-specific customizable bulk discounts.

## ⚠️ Project Disclaimer

This project is an independent academic/prototype concept proposing a Bulk Orders feature inspired by the Swiggy food delivery experience.

It is not an officially launched Swiggy feature and is not affiliated with or endorsed by Swiggy.

Restaurant information, pricing and discounts used in the prototype are illustrative sample data. No real transactions or payments are processed.

---

## 🎯 Project Objective

Our objective is to demonstrate how food ordering for large gatherings can become simpler, more affordable and more convenient through a dedicated bulk-ordering experience.

Instead of hiring a caterer or negotiating directly with restaurants, customers should be able to order food for their entire gathering through one familiar platform.

**One Restaurant. Multiple Dishes. Bulk Savings. One Simple Checkout.**
