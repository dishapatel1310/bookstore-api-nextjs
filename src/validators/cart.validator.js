/**
 * Input Validators for Cart endpoints
 */

export function validateCartItemInput(body) {
  const errors = [];

  if (!body.bookId || typeof body.bookId !== "string") {
    errors.push("bookId is required and must be a string");
  }

  if (body.quantity !== undefined) {
    const q = Number(body.quantity);
    if (isNaN(q) || q < 1 || !Number.isInteger(q)) {
      errors.push("Quantity must be a positive integer of 1 or greater");
    }
  }

  return errors;
}

export function validateCartQuantityInput(body) {
  const errors = [];
  const q = Number(body.quantity);
  if (isNaN(q) || q < 1 || !Number.isInteger(q)) {
    errors.push("Quantity must be a positive integer of 1 or greater");
  }
  return errors;
}
