/**
 * Input Validators for Orders endpoints
 */

export function validateCheckoutInput(body) {
  const errors = [];

  if (!body.shippingAddress || typeof body.shippingAddress !== "string" || body.shippingAddress.trim().length === 0) {
    errors.push("shippingAddress is required");
  }

  return errors;
}

export function validateOrderStatusInput(body) {
  const errors = [];
  const VALID_STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

  if (body.status && !VALID_STATUSES.includes(body.status.toUpperCase())) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  return errors;
}
