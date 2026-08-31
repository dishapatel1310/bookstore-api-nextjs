# 📚 Book Store REST API Platform (Next.js)

A clean, modular, and easy-to-understand **RESTful API project** for an online Book Store built with **Next.js (App Router)** in **pure JavaScript (ESM)** with **Prisma ORM**, **SQLite**, and **pure standard CSS** (zero TypeScript, zero Tailwind CSS).

---

## 🗂️ Clean Folder Structure & Layered Architecture

All logic is separated into dedicated folders for maximum readability and maintainability:

```
bookstore-nextjs-api/
│
├── 📂 prisma/                         # Database layer
│   ├── schema.prisma                  # SQLite schema definitions (Books, Authors, Users, Cart, Orders, Reviews)
│   └── seed.js                        # Seed script with realistic starter data
│
├── 📂 src/
│   ├── 📂 config/                     # Configuration
│   │   └── db.js                      # Database connection client (Prisma singleton)
│   │
│   ├── 📂 utils/                      # Shared helper utilities
│   │   ├── auth.js                    # JWT signing, verification & bcrypt password hashing
│   │   └── response.js                # Unified JSON response helpers (sendSuccess, sendPaginated, sendError)
│   │
│   ├── 📂 validators/                 # Request validation layer
│   │   ├── auth.validator.js          # Validates registration and login inputs
│   │   ├── book.validator.js          # Validates book data (price, ISBN, title, stock)
│   │   ├── author.validator.js        # Validates author data
│   │   ├── category.validator.js      # Validates category data
│   │   ├── cart.validator.js          # Validates cart item additions and quantity
│   │   ├── order.validator.js         # Validates checkout address and order statuses
│   │   └── review.validator.js        # Validates 1-5 star ratings and comments
│   │
│   ├── 📂 middlewares/                # Authentication & Authorization guards
│   │   └── auth.middleware.js         # requireAuth, requireAdmin, getAuthUser, extractToken
│   │
│   ├── 📂 services/                   # Business Logic & Database operations layer
│   │   ├── auth.service.js            # User registration, login, and profile fetching
│   │   ├── book.service.js            # Book queries, search, filter, pagination, and CRUD
│   │   ├── author.service.js          # Author queries and CRUD
│   │   ├── category.service.js        # Category queries and CRUD
│   │   ├── cart.service.js            # Cart calculation, stock checks, add/update/remove
│   │   ├── order.service.js           # Order history, atomic checkout with stock deduction
│   │   └── review.service.js          # Review submission & average rating recalculation
│   │
│   ├── 📂 controllers/                # HTTP Request Handlers
│   │   ├── auth.controller.js         # Auth endpoints controller
│   │   ├── book.controller.js         # Books catalog controller
│   │   ├── author.controller.js       # Authors controller
│   │   ├── category.controller.js     # Categories controller
│   │   ├── cart.controller.js         # Shopping cart controller
│   │   ├── order.controller.js        # Orders and checkout controller
│   │   └── review.controller.js       # Reviews and ratings controller
│   │
│   ├── 📂 docs/                       # API Documentation specifications
│   │   └── openapi.js                 # Complete OpenAPI 3.0 specification definition
│   │
│   └── 📂 app/                        # Next.js App Router (UI & API Routes)
│       ├── 📂 api/v1/                 # Thin API Route Handlers (calls controllers)
│       │   ├── 📂 health/route.js     # GET /api/v1/health
│       │   ├── 📂 auth/               # /api/v1/auth/*
│       │   ├── 📂 books/              # /api/v1/books/*
│       │   ├── 📂 authors/            # /api/v1/authors/*
│       │   ├── 📂 categories/         # /api/v1/categories/*
│       │   ├── 📂 cart/               # /api/v1/cart/*
│       │   └── 📂 orders/             # /api/v1/orders/*
│       ├── 📂 api/docs/openapi.json/  # GET /api/docs/openapi.json
│       ├── 📂 docs/page.jsx           # Interactive OpenAPI Explorer UI
│       ├── page.jsx                   # Dashboard with live health & fast test console
│       ├── layout.jsx                 # Root layout
│       └── globals.css                # Pure modern standard CSS
│
├── 📂 scripts/
│   └── test-api.mjs                   # Automated end-to-end integration test runner
│
├── package.json
├── jsconfig.json
├── next.config.mjs
├── .env / .env.example
└── README.md
```

---

## ⚡ How the Layers Work Together

```mermaid
graph LR
    Request[HTTP Request] --> RouteHandler[App Router: route.js]
    RouteHandler --> Middleware[Middleware: auth.middleware.js]
    Middleware --> Controller[Controller: book.controller.js]
    Controller --> Validator[Validator: book.validator.js]
    Controller --> Service[Service: book.service.js]
    Service --> DB[(SQLite Database via Prisma)]
    Controller --> Response[Unified JSON Response]
```

1. **Route Handler (`app/api/v1/.../route.js`)**: Thin entry point that intercepts HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
2. **Middleware (`middlewares/`)**: Verifies JWT Bearer tokens and checks user roles (`ADMIN` vs `CUSTOMER`).
3. **Controller (`controllers/`)**: Receives the request, runs validation, calls the service, and formats HTTP responses.
4. **Validator (`validators/`)**: Ensures data format, required fields, positive numbers, valid email/passwords.
5. **Service (`services/`)**: Contains all business logic, database transactions, inventory deductions, rating updates.
6. **Config / Utils (`config/`, `utils/`)**: Provides the database client, password hashing, token generation, and response formatters.

---

## 🚀 Quick Setup & Run

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup & Seeding
```bash
# Push schema to SQLite
npm run db:push

# Seed database with sample books, authors, categories & users
npm run db:seed
```

### 3. Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the **API Dashboard** or [http://localhost:3000/docs](http://localhost:3000/docs) for the **Interactive API Explorer**.

---

## 🔑 Pre-seeded Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@bookstore.com` | `Admin@123` |
| **Customer** | `customer@bookstore.com` | `Customer@123` |

---

## 📡 API Endpoints Summary

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Register a new account
- `POST /api/v1/auth/login` — Login and receive JWT access token
- `GET /api/v1/auth/me` — View current logged-in user profile
- `PUT /api/v1/auth/me` — Update user profile details
- `POST /api/v1/auth/logout` — Logout and clear cookie

### Books Catalog (`/api/v1/books`)
- `GET /api/v1/books` — Paginated search, filter (category, author, price, stock), and sort
- `GET /api/v1/books/:id` — Get single book by ID or ISBN
- `POST /api/v1/books` *(Admin)* — Add a new book
- `PUT /api/v1/books/:id` *(Admin)* — Update book details
- `DELETE /api/v1/books/:id` *(Admin)* — Delete book
- `GET /api/v1/books/:id/reviews` — Get all reviews for a book
- `POST /api/v1/books/:id/reviews` *(Auth)* — Submit rating and review

### Authors & Categories (`/api/v1/authors`, `/api/v1/categories`)
- `GET /api/v1/authors`, `POST /api/v1/authors` *(Admin)*, `GET /api/v1/authors/:id`
- `GET /api/v1/categories`, `POST /api/v1/categories` *(Admin)*, `GET /api/v1/categories/:id`

### Shopping Cart (`/api/v1/cart`)
- `GET /api/v1/cart` — View current cart with subtotal calculation
- `POST /api/v1/cart` — Add book or increment quantity
- `PATCH /api/v1/cart/:itemId` — Update quantity
- `DELETE /api/v1/cart/:itemId` — Remove item from cart
- `DELETE /api/v1/cart` — Clear cart

### Orders & Checkout (`/api/v1/orders`)
- `POST /api/v1/orders/checkout` — Atomic transaction: validate cart, deduct stock, create order, clear cart
- `GET /api/v1/orders` — Order history (User sees own, Admin sees all)
- `GET /api/v1/orders/:id` — Order details
- `PATCH /api/v1/orders/:id/status` *(Admin)* — Update status (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`)

---

## 🧪 Run Automated Tests

```bash
npm run test:api
```
