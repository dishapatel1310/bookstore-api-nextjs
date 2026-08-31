// Automated API Integration Test Runner for Bookstore REST API
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failedTests++;
  }
}

async function runTests() {
  console.log(`\n🚀 Starting Bookstore API Test Suite against ${BASE_URL}...\n`);

  try {
    // Test 1: Health Check
    console.log("🔹 1. Testing System Health Check...");
    const healthRes = await fetch(`${BASE_URL}/api/v1/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, "Health check responds with 200 OK");
    assert(healthData.data?.database === "connected", "Database is connected");

    // Test 2: Admin Login
    console.log("\n🔹 2. Testing Admin Authentication...");
    const adminLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@bookstore.com",
        password: "Admin@123",
      }),
    });
    const adminLoginData = await adminLoginRes.json();
    assert(adminLoginRes.status === 200, "Admin login responds with 200");
    assert(!!adminLoginData.data?.token, "Received valid JWT token for admin");
    assert(adminLoginData.data?.user?.role === "ADMIN", "Admin role verified");
    const adminToken = adminLoginData.data.token;

    // Test 3: Customer Login
    console.log("\n🔹 3. Testing Customer Authentication...");
    const custLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "customer@bookstore.com",
        password: "Customer@123",
      }),
    });
    const custLoginData = await custLoginRes.json();
    assert(custLoginRes.status === 200, "Customer login responds with 200");
    assert(!!custLoginData.data?.token, "Received valid JWT token for customer");
    const customerToken = custLoginData.data.token;

    // Test 4: Books Catalog & Search
    console.log("\n🔹 4. Testing Books Catalog, Search & Filtering...");
    const booksRes = await fetch(`${BASE_URL}/api/v1/books?page=1&limit=5`);
    const booksData = await booksRes.json();
    assert(booksRes.status === 200, "Books catalog responds with 200");
    assert(Array.isArray(booksData.data), "Books data is an array");
    assert(booksData.pagination?.total > 0, "Pagination total is greater than 0");

    const searchRes = await fetch(`${BASE_URL}/api/v1/books?q=Clean`);
    const searchData = await searchRes.json();
    assert(searchRes.status === 200, "Search responds with 200");
    assert(searchData.data.some(b => b.title.includes("Clean")), "Search returns matching book");
    const targetBook = booksData.data[0];

    // Test 5: Get Book By ID
    console.log("\n🔹 5. Testing Single Book Details...");
    const singleBookRes = await fetch(`${BASE_URL}/api/v1/books/${targetBook.id}`);
    const singleBookData = await singleBookRes.json();
    assert(singleBookRes.status === 200, "Book details retrieved with 200");
    assert(singleBookData.data?.id === targetBook.id, "Book ID matches request");

    // Test 6: Shopping Cart Addition & Retrieval
    console.log("\n🔹 6. Testing Shopping Cart Flow...");
    const addToCartRes = await fetch(`${BASE_URL}/api/v1/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        bookId: targetBook.id,
        quantity: 1,
      }),
    });
    const addToCartData = await addToCartRes.json();
    assert(addToCartRes.status === 200, "Add to cart responds with 200 OK");

    const getCartRes = await fetch(`${BASE_URL}/api/v1/cart`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const getCartData = await getCartRes.json();
    assert(getCartRes.status === 200, "Get cart responds with 200");
    assert(getCartData.data?.totalItems >= 1, "Cart contains at least 1 item");

    // Test 7: Order Checkout
    console.log("\n🔹 7. Testing Order Checkout & Inventory Deduction...");
    const checkoutRes = await fetch(`${BASE_URL}/api/v1/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        shippingAddress: "456 Test Avenue, Suite 10, Cityville",
        contactPhone: "+1 (555) 999-8888",
        paymentMethod: "CREDIT_CARD",
        notes: "Automated test order",
      }),
    });
    const checkoutData = await checkoutRes.json();
    assert(checkoutRes.status === 201, "Checkout completes with 201 Created");
    assert(!!checkoutData.data?.orderNumber, "Order number generated");

    // Test 8: Book Review Submission
    console.log("\n🔹 8. Testing Book Review & Rating System...");
    const reviewRes = await fetch(`${BASE_URL}/api/v1/books/${targetBook.id}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        rating: 5,
        comment: "Excellent read! Verified during integration testing.",
      }),
    });
    const reviewData = await reviewRes.json();
    assert(reviewRes.status === 200 || reviewRes.status === 201, "Review posted successfully");

    // Test 9: Protected Route Authorization Check (RBAC)
    console.log("\n🔹 9. Testing RBAC / Security Protection...");
    const unauthCreateRes = await fetch(`${BASE_URL}/api/v1/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Hack Book" }),
    });
    assert(unauthCreateRes.status === 401, "Unauthenticated POST /books blocked with 401");

    const forbiddenCreateRes = await fetch(`${BASE_URL}/api/v1/books`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`, // customer is not admin
      },
      body: JSON.stringify({ title: "Hack Book" }),
    });
    assert(forbiddenCreateRes.status === 403, "Non-admin POST /books blocked with 403 Forbidden");

    // Test 10: OpenAPI Spec JSON endpoint
    console.log("\n🔹 10. Testing OpenAPI Documentation Spec Endpoint...");
    const openapiRes = await fetch(`${BASE_URL}/api/docs/openapi.json`);
    const openapiData = await openapiRes.json();
    assert(openapiRes.status === 200, "OpenAPI endpoint responds with 200");
    assert(openapiData.openapi === "3.0.3", "OpenAPI spec version is 3.0.3");

    console.log("\n==========================================");
    console.log(`📊 Test Results: ${passedTests} passed, ${failedTests} failed`);
    console.log("==========================================\n");

    if (failedTests > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error("\n❌ Test execution failed with network/server error:", error.message);
    process.exit(1);
  }
}

runTests();
