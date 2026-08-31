import "./globals.css";

export const metadata = {
  title: "Book Store REST API - Next.js Platform",
  description: "Modern, production-ready Book Store REST API with authentication, catalog management, shopping cart, orders, reviews, and interactive documentation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="nav-container">
            <a href="/" className="logo">
              <span className="logo-icon">📚</span>
              <span>BookStore API</span>
            </a>
            <nav className="nav-links">
              <a href="/" className="nav-link">
                Dashboard
              </a>
              <a href="/docs" className="nav-link">
                API Docs & Explorer
              </a>
              <a
                href="/api/v1/health"
                target="_blank"
                rel="noreferrer"
                className="badge badge-success"
              >
                ● System Live
              </a>
            </nav>
          </div>
        </header>

        <main className="main-container">{children}</main>

        <footer className="footer">
          <p>
            Book Store REST API Platform &copy; {new Date().getFullYear()} — Built with Next.js App Router, Prisma ORM & SQLite.
          </p>
        </footer>
      </body>
    </html>
  );
}
