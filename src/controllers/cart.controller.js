/**
 * Cart Controller — Coordinates shopping cart management
 */
import * as cartService from "../services/cart.service.js";
import { validateCartItemInput, validateCartQuantityInput } from "../validators/cart.validator.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function handleGetCart(user) {
  try {
    const cart = await cartService.getUserCart(user.id);
    return sendSuccess(cart, "Cart retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleAddToCart(user, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateCartItemInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const cartItem = await cartService.addItemToCart(user.id, body);
    return sendSuccess(cartItem, "Item added to cart", 200);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateCartItem(user, itemId, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateCartQuantityInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const updatedItem = await cartService.updateCartItemQuantity(user.id, itemId, body.quantity);
    return sendSuccess(updatedItem, "Cart item updated");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleRemoveCartItem(user, itemId) {
  try {
    await cartService.removeCartItem(user.id, itemId);
    return sendSuccess(null, "Item removed from cart");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleClearCart(user) {
  try {
    await cartService.clearUserCart(user.id);
    return sendSuccess(null, "Cart cleared successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
