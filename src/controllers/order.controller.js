/**
 * Order Controller — Coordinates order history, checkout, and status updates
 */
import * as orderService from "../services/order.service.js";
import { validateCheckoutInput, validateOrderStatusInput } from "../validators/order.validator.js";
import { sendSuccess, sendPaginated, sendError } from "../utils/response.js";

export async function handleGetOrders(user, req) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const status = searchParams.get("status");
    const filterUserId = searchParams.get("userId");

    const { orders, total } = await orderService.getOrders({
      userId: user.id,
      isAdmin: user.role === "ADMIN",
      page,
      limit,
      status,
      filterUserId,
    });

    return sendPaginated(orders, total, page, limit, "Orders retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleGetOrderById(user, orderId) {
  try {
    const order = await orderService.getOrderById(orderId, user.id, user.role === "ADMIN");
    return sendSuccess(order, "Order details retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 404);
  }
}

export async function handleCheckout(user, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateCheckoutInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const newOrder = await orderService.checkoutCart(user, body);
    return sendSuccess(newOrder, "Order placed successfully", 201);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateOrderStatus(orderId, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateOrderStatusInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const updatedOrder = await orderService.updateOrderStatus(orderId, body);
    return sendSuccess(updatedOrder, `Order status updated to ${updatedOrder.status}`);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
