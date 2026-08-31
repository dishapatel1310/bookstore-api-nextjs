/**
 * Authentication & Authorization Middleware
 * 
 * Extracts JWT token from Authorization header or cookie,
 * checks validity, and enforces customer or admin access control.
 */
import { verifyToken } from "../utils/auth.js";
import { db } from "../config/db.js";
import { sendError } from "../utils/response.js";

/**
 * Extract bearer token from Request Authorization header or cookies
 */
export function extractToken(req) {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7).trim();
  }

  const cookieHeader = req.headers.get("cookie");
  if (cookieHeader) {
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [k, ...v] = c.split("=");
        return [k, decodeURIComponent(v.join("="))];
      })
    );
    if (cookies.token) {
      return cookies.token;
    }
  }

  return null;
}

/**
 * Get current authenticated user profile without throwing error
 */
export async function getAuthUser(req) {
  const token = extractToken(req);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload || !payload.userId) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        address: true,
        createdAt: true,
      },
    });
    return user;
  } catch {
    return null;
  }
}

/**
 * Require valid user authentication
 * Returns { user, errorResponse: null } or { user: null, errorResponse }
 */
export async function requireAuth(req) {
  const user = await getAuthUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: sendError("Unauthorized: Please provide a valid Bearer token", 401),
    };
  }
  return { user, errorResponse: null };
}

/**
 * Require Admin role authentication
 * Returns { user, errorResponse: null } or { user: null, errorResponse }
 */
export async function requireAdmin(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return { user: null, errorResponse };

  if (user.role !== "ADMIN") {
    return {
      user: null,
      errorResponse: sendError("Forbidden: Administrator privileges required", 403),
    };
  }

  return { user, errorResponse: null };
}
