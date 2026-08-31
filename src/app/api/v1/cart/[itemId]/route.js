import { requireAuth } from "../../../../../middlewares/auth.middleware.js";
import * as cartController from "../../../../../controllers/cart.controller.js";

export async function PUT(req, { params }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { itemId } = await params;
  return await cartController.handleUpdateCartItem(user, itemId, req);
}

export async function DELETE(req, { params }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { itemId } = await params;
  return await cartController.handleRemoveFromCart(user, itemId);
}
