/**
 * OpenAPI 3.0.3 Specification Definition
 */
export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Book Store REST API",
    version: "1.0.0",
    description: "A production-grade, cleanly structured RESTful API for an online Book Store platform built with Next.js App Router, Prisma ORM, and SQLite. Features modular Architecture (Controllers, Services, Middlewares, Validators, Utils), JWT Authentication & RBAC, Shopping Cart, Orders with Atomic Stock Deduction, and Verified Reviews.",
    contact: {
      name: "API Support",
      email: "support@bookstore.example.com",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local Development Server",
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter your JWT token obtained from `/api/v1/auth/login` or `/api/v1/auth/register`",
      },
    },
  },
  paths: {
    "/api/v1/health": {
      get: {
        tags: ["System"],
        summary: "Check API health & Database status",
        responses: { 200: { description: "API is healthy and online" } },
      },
    },
    "/api/v1/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new customer or admin",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "name"],
                properties: {
                  email: { type: "string", format: "email", example: "reader@example.com" },
                  password: { type: "string", minLength: 6, example: "Secret123" },
                  name: { type: "string", example: "Alex Johnson" },
                  role: { type: "string", enum: ["CUSTOMER", "ADMIN"], example: "CUSTOMER" },
                  phone: { type: "string", example: "+1 (555) 123-4567" },
                  address: { type: "string", example: "123 Main St, New York, NY" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "User registered successfully" },
          400: { description: "Validation error" },
          409: { description: "Email already registered" },
        },
      },
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Authenticate user and get JWT token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "customer@bookstore.com" },
                  password: { type: "string", example: "Customer@123" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login successful with token" },
          401: { description: "Invalid credentials" },
        },
      },
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Get current user profile",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Profile retrieved" } },
      },
      put: {
        tags: ["Authentication"],
        summary: "Update current user profile",
        security: [{ BearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  phone: { type: "string" },
                  address: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Profile updated" } },
      },
    },
    "/api/v1/auth/logout": {
      post: {
        tags: ["Authentication"],
        summary: "Log out user (clears session cookie)",
        responses: { 200: { description: "Logged out" } },
      },
    },
    "/api/v1/books": {
      get: {
        tags: ["Books"],
        summary: "List, search, filter and paginate books",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Search query across title, description, ISBN, or author" },
          { name: "category", in: "query", schema: { type: "string" }, description: "Category ID or slug" },
          { name: "author", in: "query", schema: { type: "string" }, description: "Author ID or name" },
          { name: "minPrice", in: "query", schema: { type: "number" } },
          { name: "maxPrice", in: "query", schema: { type: "number" } },
          { name: "inStock", in: "query", schema: { type: "boolean" } },
          { name: "featured", in: "query", schema: { type: "boolean" } },
          { name: "sortBy", in: "query", schema: { type: "string", enum: ["createdAt", "price", "rating", "title", "reviews"] } },
          { name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } },
        ],
        responses: { 200: { description: "Paginated books list" } },
      },
      post: {
        tags: ["Books"],
        summary: "Create a new book (Admin only)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "isbn", "description", "price", "stock", "authorId", "categoryId"],
                properties: {
                  title: { type: "string", example: "The Pragmatic Programmer" },
                  isbn: { type: "string", example: "978-0135957059" },
                  description: { type: "string", example: "Your journey to mastery in software development." },
                  price: { type: "number", example: 45.99 },
                  originalPrice: { type: "number", example: 59.99 },
                  stock: { type: "integer", example: 50 },
                  coverImage: { type: "string", example: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c" },
                  pages: { type: "integer", example: 352 },
                  publishedYear: { type: "integer", example: 2019 },
                  publisher: { type: "string", example: "Addison-Wesley" },
                  language: { type: "string", example: "English" },
                  featured: { type: "boolean", example: true },
                  authorId: { type: "string" },
                  categoryId: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Book created" } },
      },
    },
    "/api/v1/books/{id}": {
      get: {
        tags: ["Books"],
        summary: "Get book details by ID or ISBN",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Book details" } },
      },
      put: {
        tags: ["Books"],
        summary: "Update book details (Admin only)",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Book updated" } },
      },
      delete: {
        tags: ["Books"],
        summary: "Delete a book (Admin only)",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Book deleted" } },
      },
    },
    "/api/v1/books/{id}/reviews": {
      get: {
        tags: ["Reviews"],
        summary: "Get all reviews for a book",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Reviews list" } },
      },
      post: {
        tags: ["Reviews"],
        summary: "Submit review and 1-5 star rating",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rating", "comment"],
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
                  comment: { type: "string", example: "Inspiring book! A timeless classic." },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Review submitted" } },
      },
    },
    "/api/v1/authors": {
      get: {
        tags: ["Authors"],
        summary: "List all authors",
        responses: { 200: { description: "Authors list" } },
      },
      post: {
        tags: ["Authors"],
        summary: "Create author (Admin only)",
        security: [{ BearerAuth: [] }],
        responses: { 201: { description: "Author created" } },
      },
    },
    "/api/v1/categories": {
      get: {
        tags: ["Categories"],
        summary: "List all categories",
        responses: { 200: { description: "Categories list" } },
      },
      post: {
        tags: ["Categories"],
        summary: "Create category (Admin only)",
        security: [{ BearerAuth: [] }],
        responses: { 201: { description: "Category created" } },
      },
    },
    "/api/v1/cart": {
      get: {
        tags: ["Shopping Cart"],
        summary: "Get current user's shopping cart",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Cart retrieved" } },
      },
      post: {
        tags: ["Shopping Cart"],
        summary: "Add item to cart",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["bookId"],
                properties: {
                  bookId: { type: "string" },
                  quantity: { type: "integer", default: 1 },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Item added to cart" } },
      },
      delete: {
        tags: ["Shopping Cart"],
        summary: "Clear shopping cart",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Cart cleared" } },
      },
    },
    "/api/v1/cart/{itemId}": {
      patch: {
        tags: ["Shopping Cart"],
        summary: "Update cart item quantity",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Quantity updated" } },
      },
      delete: {
        tags: ["Shopping Cart"],
        summary: "Remove item from cart",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "itemId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Item removed" } },
      },
    },
    "/api/v1/orders": {
      get: {
        tags: ["Orders"],
        summary: "List orders",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Orders list" } },
      },
    },
    "/api/v1/orders/checkout": {
      post: {
        tags: ["Orders"],
        summary: "Checkout cart into an order & deduct inventory stock",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shippingAddress"],
                properties: {
                  shippingAddress: { type: "string", example: "742 Evergreen Terrace, Springfield, OR" },
                  contactPhone: { type: "string", example: "+1 (555) 837-1920" },
                  paymentMethod: { type: "string", enum: ["CREDIT_CARD", "PAYPAL", "CASH_ON_DELIVERY"], default: "CREDIT_CARD" },
                  notes: { type: "string", example: "Leave by front door" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Order created successfully" } },
      },
    },
    "/api/v1/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get order details",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Order details" } },
      },
    },
    "/api/v1/orders/{id}/status": {
      patch: {
        tags: ["Orders"],
        summary: "Update order status (Admin only)",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Order status updated" } },
      },
    },
  },
};

export default openApiSpec;
