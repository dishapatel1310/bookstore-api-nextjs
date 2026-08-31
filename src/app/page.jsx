"use client";

import { useState, useEffect } from "react";

export default function HomePage() {
  const [stats, setStats] = useState({
    booksCount: 0,
    status: "checking...",
    database: "checking...",
  });
  const [activeToken, setActiveToken] = useState("");
  const [activeUserType, setActiveUserType] = useState("None");
  const [testEndpoint, setTestEndpoint] = useState("/api/v1/books");
  const [testMethod, setTestMethod] = useState("GET");
  const [testBody, setTestBody] = useState("");
  const [testResponse, setTestResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  useEffect(() => {
    fetch("/api/v1/health")
      .then((res) => res.json())
      .then((res) => {
        if (res.data) {
          setStats(res.data);
        }
      })
      .catch(() => {
        setStats({ booksCount: 0, status: "offline", database: "disconnected" });
      });
  }, []);

  async function handleQuickLogin(email, password, roleName) {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success && data.data?.token) {
        setActiveToken(data.data.token);
        setActiveUserType(roleName);
        setTestResponse(data);
      } else {
        alert("Login failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function runApiTest() {
    setLoading(true);
    setTestResponse(null);
    try {
      const headers = {
        "Content-Type": "application/json",
      };
      if (activeToken) {
        headers["Authorization"] = `Bearer ${activeToken}`;
      }

      const options = {
        method: testMethod,
        headers,
      };

      if (testMethod !== "GET" && testMethod !== "DELETE" && testBody.trim()) {
        options.body = testBody;
      }

      const res = await fetch(testEndpoint, options);
      const data = await res.json();
      setTestResponse({
        httpStatus: `${res.status} ${res.statusText}`,
        body: data,
      });
    } catch (err) {
      setTestResponse({
        httpStatus: "Error",
        error: err.message,
      });
    } finally {
      setLoading(false);
    }
  }

  const presetEndpoints = [
    { label: "List Books (Search & Pagination)", method: "GET", endpoint: "/api/v1/books?page=1&limit=5", body: "" },
    { label: "Search Books (q=Clean)", method: "GET", endpoint: "/api/v1/books?q=Clean", body: "" },
    { label: "List Categories", method: "GET", endpoint: "/api/v1/categories", body: "" },
    { label: "List Authors", method: "GET", endpoint: "/api/v1/authors", body: "" },
    { label: "Get Current User Profile (/me)", method: "GET", endpoint: "/api/v1/auth/me", body: "" },
    { label: "Get Shopping Cart", method: "GET", endpoint: "/api/v1/cart", body: "" },
    { label: "List Orders", method: "GET", endpoint: "/api/v1/orders", body: "" },
    {
      label: "Register New Customer",
      method: "POST",
      endpoint: "/api/v1/auth/register",
      body: JSON.stringify({ email: `user_${Date.now()}@example.com`, password: "Password123", name: "Alex Reader", role: "CUSTOMER" }, null, 2),
    },
    {
      label: "Add Item to Cart (Post)",
      method: "POST",
      endpoint: "/api/v1/cart",
      body: JSON.stringify({ bookId: "REPLACE_WITH_BOOK_ID", quantity: 1 }, null, 2),
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <span className="badge badge-info" style={{ marginBottom: "1rem" }}>
          Next.js App Router &bull; Pure JavaScript &bull; Prisma &bull; SQLite
        </span>
        <h1>Book Store REST API Platform</h1>
        <p>
          High-performance, modular RESTful API engine with JWT Authentication, Inventory Management, Shopping Cart, Orders, Reviews, and Interactive Documentation.
        </p>
        <div className="hero-actions">
          <a href="/docs" className="btn btn-primary">
            Explore OpenAPI Docs &rarr;
          </a>
          <a href="/api/v1/health" target="_blank" rel="noreferrer" className="btn btn-secondary">
            Health Check JSON
          </a>
        </div>
      </section>

      {/* System Metrics */}
      <div className="grid-stats">
        <div className="stat-card">
          <span className="stat-label">API Status</span>
          <div className="stat-value" style={{ color: "var(--accent-success)", textTransform: "capitalize" }}>
            ● {stats.status}
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-label">Database Engine</span>
          <div className="stat-value" style={{ color: "var(--accent-info)" }}>
            SQLite (Prisma)
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-label">Indexed Catalog Books</span>
          <div className="stat-value" style={{ color: "var(--accent-warning)" }}>
            {stats.booksCount || 0}
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Session</span>
          <div className="stat-value" style={{ fontSize: "1.25rem", color: activeUserType !== "None" ? "var(--accent-success)" : "var(--text-muted)" }}>
            {activeUserType}
          </div>
        </div>
      </div>

      {/* Quick Auth Token Helper */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🔐 Fast Auth Simulator</h2>
          <span className="badge badge-info">1-Click Token Generator</span>
        </div>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1rem", fontSize: "0.9rem" }}>
          Click an account below to sign in instantly and inject the Bearer token into the live API tester:
        </p>

        <div className="token-grid">
          <div className="token-card">
            <div className="token-card-header">
              <span>Admin Account</span>
              <span className="badge badge-post">ADMIN</span>
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>admin@bookstore.com / Admin@123</p>
            <button
              onClick={() => handleQuickLogin("admin@bookstore.com", "Admin@123", "Admin")}
              className="btn btn-primary btn-sm"
              style={{ marginTop: "0.75rem", width: "100%" }}
            >
              Sign In as Admin
            </button>
          </div>

          <div className="token-card">
            <div className="token-card-header">
              <span>Customer Account</span>
              <span className="badge badge-get">CUSTOMER</span>
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>customer@bookstore.com / Customer@123</p>
            <button
              onClick={() => handleQuickLogin("customer@bookstore.com", "Customer@123", "Customer")}
              className="btn btn-secondary btn-sm"
              style={{ marginTop: "0.75rem", width: "100%" }}
            >
              Sign In as Customer
            </button>
          </div>
        </div>

        {activeToken && (
          <div style={{ marginTop: "1.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--accent-success)" }}>
                Active JWT Bearer Token:
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeToken);
                  setCopiedToken(true);
                  setTimeout(() => setCopiedToken(false), 2000);
                }}
                className="btn btn-secondary btn-sm"
              >
                {copiedToken ? "Copied! ✓" : "Copy Token"}
              </button>
            </div>
            <div className="token-val">{activeToken}</div>
          </div>
        )}
      </div>

      {/* Live API Tester */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">⚡ Live API Tester</h2>
          <span className="badge badge-get">Interactive Console</span>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "block", marginBottom: "0.4rem" }}>
            Choose a Preset Test Request:
          </label>
          <select
            className="select-input"
            style={{ width: "100%" }}
            onChange={(e) => {
              const selected = presetEndpoints[parseInt(e.target.value, 10)];
              if (selected) {
                setTestMethod(selected.method);
                setTestEndpoint(selected.endpoint);
                setTestBody(selected.body);
              }
            }}
          >
            {presetEndpoints.map((item, idx) => (
              <option key={idx} value={idx}>
                {item.method} — {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="tester-bar">
          <select
            className="select-input"
            value={testMethod}
            onChange={(e) => setTestMethod(e.target.value)}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>

          <input
            type="text"
            className="text-input"
            value={testEndpoint}
            onChange={(e) => setTestEndpoint(e.target.value)}
            placeholder="/api/v1/books"
          />

          <button onClick={runApiTest} disabled={loading} className="btn btn-primary">
            {loading ? "Sending..." : "Send Request 🚀"}
          </button>
        </div>

        {(testMethod === "POST" || testMethod === "PUT" || testMethod === "PATCH") && (
          <div>
            <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "block", marginBottom: "0.4rem" }}>
              Request JSON Body:
            </label>
            <textarea
              className="code-editor"
              value={testBody}
              onChange={(e) => setTestBody(e.target.value)}
              placeholder='{ "title": "New Book", "price": 29.99 }'
            />
          </div>
        )}

        {testResponse && (
          <div style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                HTTP Response:
              </span>
              <span className="badge badge-info">{testResponse.httpStatus}</span>
            </div>
            <div className="response-box">
              {JSON.stringify(testResponse.body || testResponse, null, 2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
