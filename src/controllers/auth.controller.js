/**
 * Auth Controller — Coordinates request parsing, validation, and authentication service
 */
import * as authService from "../services/auth.service.js";
import { validateRegisterInput, validateLoginInput } from "../validators/auth.validator.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function handleRegister(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateRegisterInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const { user, token } = await authService.registerUser(body);

    const response = sendSuccess({ user, token }, "User registered successfully", 201);
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleLogin(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateLoginInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const { user, token } = await authService.loginUser(body);

    const response = sendSuccess({ user, token }, "Login successful", 200);
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleGetProfile(user) {
  try {
    const profile = await authService.getUserProfile(user.id);
    return sendSuccess(profile, "Profile retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateProfile(user, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const updated = await authService.updateUserProfile(user.id, body);
    return sendSuccess(updated, "Profile updated successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleLogout() {
  const response = sendSuccess(null, "Logged out successfully");
  response.cookies.delete("token");
  return response;
}
