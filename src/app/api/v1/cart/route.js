import { requireAuth } from "../../../middlewares/auth.middleware.js";
import * as cartController from "../../../controllers/cart.controller.js";

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await cartController.handleGetCart(user);
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await cartController.handleAddToCart(user, req);
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await cartController.handleClearCart(user);
}
