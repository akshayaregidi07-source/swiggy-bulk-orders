# SWIGGY BULK ORDERS
## Project Instructions & Team Development Guidelines

**Project:** Swiggy Bulk Orders – Bulk Food Ordering for Gatherings  
**Project Type:** Interactive Web Application Prototype  
**Team Size:** 4 Members  
**Version:** 1.0

---

# 1. PROJECT OVERVIEW

Swiggy Bulk Orders is a proposed feature that introduces a dedicated bulk food ordering experience within the Swiggy application.

The platform allows customers to order food for gatherings of 10–50 people from a single restaurant at special discounted prices.

### Problem Statement

Customers organizing family gatherings, birthday parties, housewarming ceremonies and other small events often struggle to arrange food for 10–50 people.

Existing food delivery applications do not provide a dedicated experience for bulk ordering, quantity-based discounts, restaurant bulk availability and advance delivery coordination.

### Proposed Solution

Introduce a dedicated **Bulk Orders** section where customers can:

- Discover restaurants accepting bulk orders.
- Browse restaurant menus.
- Select multiple food items and quantities.
- Receive discounts based on the number of people.
- View transparent pricing and savings.
- Schedule delivery in advance.
- Place the entire order through a single checkout.

### Target Audience

Customers arranging food for gatherings of 10–50 people.

---

# 2. TECHNOLOGY STACK

All team members must follow the same technology stack.

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Project setup and build tool |
| JavaScript ES6+ | Application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| React Router DOM | Page navigation |
| React Context API | Shared application state |
| LocalStorage | Cart and demo order persistence |
| Lucide React | Icons |
| Git | Version control |
| GitHub | Source code collaboration |
| Vercel | Application deployment |

### Dependencies

The project will use:

- react
- react-dom
- vite
- react-router-dom
- lucide-react

All dependencies must be maintained in the common `package.json`.

### Backend Requirements

The initial prototype will be frontend-focused.

Use:
- Static sample restaurant data.
- JavaScript-based discount calculations.
- React Context API for shared cart state.
- LocalStorage for persistence.

A real backend, database and payment gateway are not mandatory.

Do not assume access to Swiggy's private APIs or actual restaurant availability data.

---

# 3. TEAM MEMBERS & WORK DISTRIBUTION

Each member has an independent module and Git branch.

## MEMBER 1 – KEERTHANA

**Module:** Home Page & Restaurant Discovery

**Git Branch:** `feature/restaurant-discovery`

### Responsibilities

1. Develop the main home page.
2. Create the navigation bar and header.
3. Introduce the Bulk Orders entry point.
4. Develop the Bulk Orders landing page.
5. Display restaurants accepting bulk orders.
6. Create restaurant cards containing:
   - Restaurant name.
   - Restaurant image.
   - Cuisine.
   - Rating.
   - Estimated preparation/delivery time.
   - Available bulk discounts.
7. Implement restaurant search.
8. Implement cuisine filters.
9. Create restaurant detail pages.
10. Display restaurant menus and bulk-order information.

### Deliverables

- Home page.
- Bulk Orders page.
- Restaurant listing.
- Restaurant details.
- Search and filtering functionality.

---

## MEMBER 2 – AKSHAYA

**Module:** Bulk Ordering & Cart Management

**Git Branch:** `feature/bulk-ordering`

### Responsibilities

1. Develop the restaurant menu interface.
2. Display food images, names, descriptions and prices.
3. Implement quantity selection.
4. Implement Add to Cart functionality.
5. Implement quantity increment and decrement.
6. Allow customers to remove cart items.
7. Display the total number of ordered items.
8. Calculate food subtotal.
9. Support orders for 10–50 people.
10. Implement a single-restaurant cart.
11. Create the cart review interface.
12. Integrate cart information with checkout.

### Deliverables

- Restaurant menu.
- Food item components.
- Quantity selectors.
- Add to Cart functionality.
- Cart management.
- Subtotal calculation.

---

## MEMBER 3 – LIKITHA

**Module:** Bulk Discounts & Pricing

**Git Branch:** `feature/bulk-discounts`

### Responsibilities

1. Implement the bulk discount calculation system.
2. Implement the proposed discount slabs.

| Number of People | Discount |
|---|---|
| 10–19 | 5% |
| 20–29 | 10% |
| 30–39 | 15% |
| 40–50 | 20% |

3. Calculate applicable discounts automatically.
4. Display original food bill.
5. Display discount percentage.
6. Calculate discount amount.
7. Display final payable amount.
8. Display total savings.
9. Create a transparent pricing breakdown.
10. Ensure consistent pricing between cart and checkout.

### Example

Original food bill: ₹6,000

Number of people: 30

Discount: 15%

Discount amount: ₹900

Final payable amount: ₹5,100

### Deliverables

- Discount calculation utility.
- Discount display component.
- Pricing summary.
- Savings indicator.

### Pricing Rules

- Discounts must be calculated automatically.
- Discounts must be applied only once.
- Original and discounted prices must be visible.
- All calculations must be accurate.
- Discount slabs are illustrative and must be configurable.

---

## MEMBER 4 – YASASVI

**Module:** Scheduling, Checkout & Order Confirmation

**Git Branch:** `feature/checkout-scheduling`

### Responsibilities

1. Develop the checkout interface.
2. Create customer information fields.
3. Implement delivery address input.
4. Implement scheduled delivery selection.
5. Allow customers to select a delivery date.
6. Allow customers to select delivery time.
7. Display complete order summary.
8. Display subtotal, discount and final payable amount.
9. Create the final order placement interface.
10. Develop order confirmation screen.
11. Generate a demo order ID.
12. Display delivery details after order placement.
13. Save demo order information in LocalStorage.

### Deliverables

- Checkout page.
- Customer information form.
- Address form.
- Delivery scheduler.
- Order summary.
- Order confirmation page.

---

# 4. PROJECT FOLDER STRUCTURE

The following structure must be followed throughout development.

```text
swiggy-bulk-orders/
│
├── public/
│   └── images/
│
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── Button.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── BulkOrders.jsx
│   │   ├── RestaurantDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   └── OrderSuccess.jsx
│   │
│   ├── features/
│   │   ├── restaurants/
│   │   ├── ordering/
│   │   ├── discounts/
│   │   └── scheduling/
│   │
│   ├── context/
│   │   └── CartContext.jsx
│   │
│   ├── data/
│   │   └── restaurants.js
│   │
│   ├── utils/
│   │   └── pricing.js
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

Members must work primarily within their assigned module folders.

Shared files must not be modified without team communication.

---

# 5. APPLICATION FUNCTIONAL REQUIREMENTS

The application must demonstrate the following complete user journey.

### Step 1: Home Page

- Customer opens the application.
- Bulk Orders option is clearly visible.
- Customer navigates to Bulk Orders.

### Step 2: Restaurant Discovery

- Customer browses available restaurants.
- Customer views restaurant details and discounts.
- Customer selects one restaurant.

### Step 3: Food Selection

- Customer views the restaurant menu.
- Customer selects food items.
- Customer specifies quantities.
- Customer adds items to the cart.

### Step 4: Bulk Discount

- Customer selects the number of people.
- Applicable discount is calculated.
- Original price, discount and final price are displayed.

### Step 5: Cart

- Customer reviews selected food items.
- Customer modifies quantities or removes items.
- Pricing updates automatically.

### Step 6: Scheduling

- Customer selects delivery date.
- Customer selects delivery time.
- Customer enters delivery address.

### Step 7: Checkout

- Customer reviews the complete order.
- Customer confirms the order.

### Step 8: Confirmation

- Application displays successful order placement.
- A demo order ID is generated.
- Order details are displayed.

---

# 6. DESIGN GUIDELINES

### Design Theme

Use a modern Swiggy-inspired orange and white theme.

### Colour Palette

| Element | Colour |
|---|---|
| Primary | `#FC8019` |
| Secondary | `#FFFFFF` |
| Main Text | `#282C3F` |
| Background | `#F7F7F7` |
| Success | `#267E3E` |
| Borders | `#E9E9EB` |

### UI Standards

1. Maintain consistent typography.
2. Use a common navigation bar.
3. Use reusable components.
4. Maintain consistent spacing and border radius.
5. Use appropriate food and restaurant images.
6. Keep the interface clean and professional.
7. Implement hover and active states.
8. Ensure responsive layouts.
9. Avoid unnecessary animations.
10. Implement proper empty-cart and validation states.

### Responsive Requirements

The application must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

The prototype must be presented as a proposed Swiggy feature, not an officially launched feature.

---

# 7. GIT & GITHUB COLLABORATION WORKFLOW

All members must use the same GitHub repository.

**Important: All Git operations, including cloning, branching, committing, pulling and pushing, must be performed using the terminal.**

The GitHub website will be used for repository settings, collaborator management, Pull Requests and code reviews.

### Branch Allocation

| Member | Branch |
|---|---|
| Keerthana | `feature/restaurant-discovery` |
| Akshaya | `feature/bulk-ordering` |
| Likitha | `feature/bulk-discounts` |
| Yasasvi | `feature/checkout-scheduling` |

### Step 1: Clone the repository

Every member must execute:

```bash
git clone YOUR_REPOSITORY_URL
cd swiggy-bulk-orders
```

### Step 2: Create an individual branch

Example for Akshaya:

```bash
git checkout -b feature/bulk-ordering
```

Other members must use their respective assigned branch names.

### Step 3: Work on the assigned module

Each member must modify only the assigned module files unless changes are coordinated with the team.

### Step 4: Check modified files

```bash
git status
```

### Step 5: Stage changes

```bash
git add .
```

### Step 6: Commit changes

```bash
git commit -m "Implement bulk ordering module"
```

### Step 7: Push changes

For the first push:

```bash
git push -u origin feature/bulk-ordering
```

For subsequent pushes:

```bash
git push
```

### Step 8: Create a Pull Request

After pushing:

1. Open the common GitHub repository.
2. Navigate to Pull Requests.
3. Click New Pull Request.
4. Select the individual feature branch.
5. Select `main` as the target branch.
6. Create the Pull Request.
7. Request a review.
8. Merge only after successful testing.

### Step 9: Get the latest integrated project

After a Pull Request is merged:

```bash
git checkout main
git pull origin main
```

Update the individual feature branch:

```bash
git checkout feature/bulk-ordering
git merge main
```

Replace the branch name with the respective member's branch.

### Git Rules

1. Never push directly to main.
2. Each member must work on their assigned branch.
3. All changes must go through Pull Requests.
4. Always pull the latest main before starting new work.
5. Do not upload `node_modules`.
6. Do not overwrite another member's files.
7. Do not force-push to shared branches.
8. Communicate before modifying shared files.
9. Test the application before creating Pull Requests.
10. Resolve merge conflicts carefully.

---

# 8. INTEGRATION GUIDELINES

### Shared Files

The following files are shared across the application:

- `App.jsx`
- `main.jsx`
- `index.css`
- `Navbar.jsx`
- `package.json`

Major changes to these files must be coordinated.

### Shared Restaurant Data

All members must follow a common restaurant data structure.

Example:

```javascript
{
  id: 1,
  name: "Paradise Biryani",
  cuisine: "Biryani",
  rating: 4.5,
  bulkDiscount: true,
  minPeople: 10,
  maxPeople: 50,
  menu: []
}
```

### Shared State Requirements

- Cart information must be accessible throughout the application.
- Discount calculations must be consistent.
- Checkout must receive updated cart information.
- Order confirmation must display the final order details.
- LocalStorage must not contain conflicting or duplicate order information.

### Communication

Members must communicate before changing shared components, application state or common data structures.

All modules must export their components and functions clearly.

---

# 9. TESTING REQUIREMENTS

### Keerthana – Restaurant Discovery

- Restaurant cards display correctly.
- Search functionality works.
- Filters work.
- Restaurant navigation works.

### Akshaya – Bulk Ordering

- Items can be added to the cart.
- Quantities can be changed.
- Items can be removed.
- Cart subtotal updates correctly.

### Likitha – Bulk Discounts

- All four discount slabs work.
- Boundary values are tested.
- Discount amounts are correct.
- Final payable amount is accurate.

### Yasasvi – Checkout

- Required fields are validated.
- Past delivery dates are prevented.
- Delivery time selection works.
- Order confirmation displays correct information.

### Final Integration

Test the complete application from home page to order confirmation.

---

# 10. OPTIONAL ENHANCEMENTS

These features may be implemented after completing the core application.

1. People-based food quantity suggestions.
2. Restaurant bulk capacity indicators.
3. Vegetarian/non-vegetarian filters.
4. Minimum order validation.
5. Estimated preparation time.
6. Bulk savings comparison.
7. Order summary download.
8. Better error and empty states.

These enhancements must not delay the completion of the main functionality.

---

# 11. FINAL SUBMISSION REQUIREMENTS

The following deliverables must be submitted.

| Deliverable | Requirement |
|---|---|
| Live Prototype | Vercel deployment URL |
| GitHub Repository | Complete source code |
| README.md | Project documentation |
| INSTRUCTIONS.md | Team development guidelines |
| PROJECT_REPORT.md | Final project report |
| CONTRIBUTIONS.md | Individual contributions |
| Screenshots | Application screenshots |
| Demo Video | Application walkthrough, if required |

### Deployment

The final application must be deployed using Vercel.

The deployment URL must be publicly accessible to evaluators.

### README.md must contain

- Project title.
- Problem statement.
- Proposed solution.
- Technology stack.
- Features.
- Team member names.
- Screenshots.
- Local installation instructions.
- Live prototype URL.

---

# 12. STRICT PROJECT RULES

1. All members must contribute to the same GitHub repository.
2. All members must follow the common technology stack.
3. Only one integrated React application must be developed.
4. Separate independent React projects are not allowed.
5. The application must be functional, not just static screenshots.
6. Every visible button must perform its intended action.
7. All pricing calculations must be accurate.
8. All pages must follow a consistent design.
9. Do not assume access to actual Swiggy APIs.
10. Use sample restaurant data for the prototype.
11. Do not implement real payment processing.
12. Do not upload unnecessary files.
13. Do not push unfinished code directly to main.
14. Test all modules after integration.
15. Complete documentation and deployment before submission.

---

# 13. DEFINITION OF COMPLETION

The project is considered complete only when:

- All four modules are developed.
- All modules are integrated successfully.
- Restaurant discovery works.
- Food selection and quantity management work.
- Bulk discount calculations work.
- Cart management works.
- Delivery scheduling works.
- Checkout works.
- Order confirmation works.
- The application is responsive.
- The GitHub repository contains the complete source code.
- The application is deployed.
- The prototype URL is accessible.
- Final documentation and submission files are ready.

---

# FINAL TEAM OBJECTIVE

Our objective is to develop a professional, interactive and user-friendly prototype demonstrating how Swiggy could introduce a dedicated Bulk Orders feature for gatherings of 10–50 people.

Each member is responsible for the quality and functionality of their assigned module. However, the final product is a collective responsibility.

**We are not building four separate pages. We are building one complete, integrated product experience.**

### PROJECT MOTTO

**One Restaurant. Multiple Dishes. Bulk Savings. One Simple Checkout.**