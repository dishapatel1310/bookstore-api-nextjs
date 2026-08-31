import { requireAuth } from "../../../../middlewares/auth.middleware.js";
import * as orderController from "../../../../controllers/order.controller.js";

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  return await orderController.handleCheckout(user, req);
}
