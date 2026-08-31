export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Book Store REST API",
    version: "1.0.0",
    description: "A production-grade RESTful API for an online Book Store platform built with Next.js App Router, Prisma ORM, and SQLite. Supports complete inventory management, user authentication (JWT), shopping cart, order placement with atomic stock deduction, reviews, and search/filtering.",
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
    schemas: {
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { type: "object" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          email: { type: "string", format: "email" },
          name: { type: "string" },
          role: { type: "string", enum: ["CUSTOMER", "ADMIN"] },
          address: { type: "string", nullable: true },
          phone: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Book: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          isbn: { type: "string" },
          description: { type: "string" },
          price: { type: "number" },
          originalPrice: { type: "number", nullable: true },
          stock: { type: "integer" },
          coverImage: { type: "string", nullable: true },
          pages: { type: "integer", nullable: true },
          publishedYear: { type: "integer", nullable: true },
          publisher: { type: "string", nullable: true },
          language: { type: "string" },
          featured: { type: "boolean" },
          averageRating: { type: "number" },
          reviewsCount: { type: "integer" },
          authorId: { type: "string" },
          categoryId: { type: "string" },
        },
      },
      Author: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          bio: { type: "string", nullable: true },
          photoUrl: { type: "string", nullable: true },
          nationality: { type: "string", nullable: true },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          slug: { type: "string" },
          description: { type: "string", nullable: true },
        },
      },
      CartItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          cartId: { type: "string" },
          bookId: { type: "string" },
          quantity: { type: "integer" },
          book: { $ref: "#/components/schemas/Book" },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "string" },
          orderNumber: { type: "string" },
          userId: { type: "string" },
          status: { type: "string", enum: ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] },
          totalAmount: { type: "number" },
          shippingAddress: { type: "string" },
          paymentMethod: { type: "string" },
          paymentStatus: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                bookId: { type: "string" },
                price: { type: "number" },
                quantity: { type: "integer" },
                subtotal: { type: "number" },
              },
            },
          },
        },
      },
      Review: {
        type: "object",
        properties: {
          id: { type: "string" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string" },
          userId: { type: "string" },
          bookId: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/api/v1/health": {
      get: {
        tags: ["System"],
        summary: "Check API health & Database status",
        responses: {
          200: { description: "API is healthy" },
        },
      },
    },
    "/api/v1/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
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
                  name: { type: "string", example: "John Doe" },
                  role: { type: "string", enum: ["CUSTOMER", "ADMIN"], example: "CUSTOMER" },
                  phone: { type: "string", example: "+1 555 123 4567" },
                  address: { type: "string", example: "123 Main St, New York, NY" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "User registered successfully" },
          400: { description: "Validation error" },
          409: { description: "Email already exists" },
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
        responses: {
          200: { description: "User profile" },
          401: { description: "Unauthorized" },
        },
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
        responses: {
          200: { description: "Profile updated" },
        },
      },
    },
    "/api/v1/auth/logout": {
      post: {
        tags: ["Authentication"],
        summary: "Log out user (clears cookies)",
        responses: {
          200: { description: "Logged out" },
        },
      },
    },
    "/api/v1/books": {
      get: {
        tags: ["Books"],
        summary: "List, search, filter and paginate books",
        parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Full-text search keyword" },
          { name: "category", in: "query", schema: { type: "string" }, description: "Category slug or ID" },
          { name: "author", in: "query", schema: { type: "string" }, description: "Author name or ID" },
          { name: "minPrice", in: "query", schema: { type: "number" } },
          { name: "maxPrice", in: "query", schema: { type: "number" } },
          { name: "inStock", in: "query", schema: { type: "boolean" } },
          { name: "featured", in: "query", schema: { type: "boolean" } },
          { name: "sortBy", in: "query", schema: { type: "string", enum: ["createdAt", "price", "rating", "title", "reviews"] } },
          { name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } },
        ],
        responses: {
          200: { description: "Paginated books list" },
        },
      },
      post: {
        tags: ["Books"],
        summary: "Add a new book (Admin only)",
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
                  description: { type: "string", example: "Your journey to mastery." },
                  price: { type: "number", example: 45.99 },
                  originalPrice: { type: "number", example: 59.99 },
                  stock: { type: "integer", example: 50 },
                  coverImage: { type: "string", example: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c" },
                  pages: { type: "integer", example: 352 },
                  publishedYear: { type: "integer", example: 2019 },
                  publisher: { type: "string", example: "Addison-Wesley" },
                  language: { type: "string", example: "English" },
                  featured: { type: "boolean", example: true },
                  authorId: { type: "string", example: "author_id_here" },
                  categoryId: { type: "string", example: "category_id_here" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Book created" },
          403: { description: "Admin privileges required" },
        },
      },
    },
    "/api/v1/books/{id}": {
      get: {
        tags: ["Books"],
        summary: "Get book details by ID or ISBN",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Book details" },
          404: { description: "Book not found" },
        },
      },
      put: {
        tags: ["Books"],
        summary: "Update book details (Admin only)",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Book updated" },
          403: { description: "Admin privileges required" },
        },
      },
      delete: {
        tags: ["Books"],
        summary: "Delete a book (Admin only)",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Book deleted" },
          403: { description: "Admin privileges required" },
        },
      },
    },
    "/api/v1/books/{id}/reviews": {
      get: {
        tags: ["Reviews"],
        summary: "Get reviews for a book",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Reviews list and average score" },
        },
      },
      post: {
        tags: ["Reviews"],
        summary: "Post a review for a book (Authenticated user)",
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
                  comment: { type: "string", example: "Exceptional book! Highly recommended." },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Review posted" },
        },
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
        summary: "Get current user's cart",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Cart items and subtotal" } },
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
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["quantity"],
                properties: { quantity: { type: "integer", minimum: 1 } },
              },
            },
          },
        },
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
        summary: "List user orders (or all if admin)",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "List of orders" } },
      },
    },
    "/api/v1/orders/checkout": {
      post: {
        tags: ["Orders"],
        summary: "Checkout shopping cart into an order",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shippingAddress"],
                properties: {
                  shippingAddress: { type: "string", example: "123 Main St, Springfield, OR" },
                  contactPhone: { type: "string", example: "+1 555 444 3333" },
                  paymentMethod: { type: "string", enum: ["CREDIT_CARD", "PAYPAL", "CASH_ON_DELIVERY"], default: "CREDIT_CARD" },
                  notes: { type: "string", example: "Leave at front porch please." },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Order created successfully & stock decremented" },
        },
      },
    },
    "/api/v1/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get order details by ID or Order Number",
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
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] },
                  paymentStatus: { type: "string", enum: ["PAID", "PENDING", "FAILED", "REFUNDED"] },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Order status updated" } },
      },
    },
  },
};
