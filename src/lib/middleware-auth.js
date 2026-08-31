import { verifyToken } from "./auth.js";
import { prisma } from "./prisma.js";
import { apiError } from "./response.js";

/**
 * Extract auth token from Request headers or cookies
 */
export function extractToken(req) {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7).trim();
  }

  // Also check cookie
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
 * Get authenticated user from request without throwing
 */
export async function getAuthUser(req) {
  const token = extractToken(req);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload || !payload.userId) return null;

  try {
    const user = await prisma.user.findUnique({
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
 * Require valid authentication
 * Returns { user, errorResponse: null } or { user: null, errorResponse }
 */
export async function requireAuth(req) {
  const user = await getAuthUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: apiError("Unauthorized: Please provide a valid Bearer token", 401),
    };
  }
  return { user, errorResponse: null };
}

/**
 * Require Admin role
 * Returns { user, errorResponse: null } or { user: null, errorResponse }
 */
export async function requireAdmin(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return { user: null, errorResponse };

  if (user.role !== "ADMIN") {
    return {
      user: null,
      errorResponse: apiError("Forbidden: Admin privileges required", 403),
    };
  }

  return { user, errorResponse: null };
}
