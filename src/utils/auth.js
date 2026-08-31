/**
 * Authentication & Cryptography Utilities
 * 
 * Provides simple helper functions to:
 * 1. Hash passwords using bcryptjs
 * 2. Compare passwords securely
 * 3. Generate signed JWT tokens
 * 4. Verify & decode JWT tokens
 */
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Secret key used for signing tokens (stored in .env)
const JWT_SECRET = process.env.JWT_SECRET || "bookstore-super-secret-jwt-key-2026-secure-and-long-enough-32bytes!";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

/**
 * Hash a plain-text password using 10 salt rounds
 * @param {string} password - Raw user password
 * @returns {Promise<string>} Hashed password string
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

/**
 * Compare plain-text password against stored bcrypt hash
 * @param {string} password - Raw password provided during login
 * @param {string} hash - Stored password hash from database
 * @returns {Promise<boolean>} True if matching, false otherwise
 */
export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a signed JWT authentication token containing user payload
 * @param {object} payload - Information to store in token (userId, email, role)
 * @returns {string} Signed JWT token string
 */
export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Verify and decode an incoming JWT token string
 * @param {string} token - The raw JWT token string
 * @returns {object|null} Decoded payload or null if invalid/expired
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
