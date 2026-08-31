import { requireAdmin } from "../../../../../middlewares/auth.middleware.js";
import * as orderController from "../../../../../controllers/order.controller.js";

export async function PUT(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await orderController.handleUpdateOrderStatus(id, req);
}
