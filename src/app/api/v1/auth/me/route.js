import { requireAuth } from "../../../../middlewares/auth.middleware.js";
import * as authController from "../../../../controllers/auth.controller.js";

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await authController.handleGetProfile(user);
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await authController.handleUpdateProfile(user, req);
}
