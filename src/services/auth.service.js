/**
 * Auth Service — Handles user registration, authentication, and profile fetching
 */
import { db } from "../config/db.js";
import { hashPassword, comparePassword, generateToken } from "../utils/auth.js";

export async function registerUser({ email, password, name, role, address, phone }) {
  const normalizedEmail = email.toLowerCase().trim();

  // Check if email is already taken
  const existing = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    const error = new Error("A user with this email address already exists");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);
  const userRole = role && role.toUpperCase() === "ADMIN" ? "ADMIN" : "CUSTOMER";

  const user = await db.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: userRole,
      address: address || null,
      phone: phone || null,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      address: true,
      phone: true,
      createdAt: true,
    },
  });

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const userProfile = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    address: user.address,
    phone: user.phone,
    createdAt: user.createdAt,
  };

  return { user: userProfile, token };
}

export async function getUserProfile(userId) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      address: true,
      phone: true,
      createdAt: true,
      cart: {
        include: {
          items: {
            include: {
              book: {
                select: {
                  id: true,
                  title: true,
                  price: true,
                  coverImage: true,
                  stock: true,
                },
              },
            },
          },
        },
      },
      _count: {
        select: {
          orders: true,
          reviews: true,
        },
      },
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
}

export async function updateUserProfile(userId, { name, phone, address }) {
  const updateData = {};
  if (name !== undefined) updateData.name = name.trim();
  if (phone !== undefined) updateData.phone = phone ? phone.trim() : null;
  if (address !== undefined) updateData.address = address ? address.trim() : null;

  const updated = await db.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      address: true,
      phone: true,
      updatedAt: true,
    },
  });

  return updated;
}
