/**
 * Lightweight pure JavaScript validation helper
 */

export function validateRegister(body) {
  const errors = [];
  if (!body.email || typeof body.email !== "string" || !body.email.includes("@")) {
    errors.push("Valid email is required");
  }
  if (!body.password || typeof body.password !== "string" || body.password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }
  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    errors.push("Name is required");
  }
  if (body.role && !["CUSTOMER", "ADMIN"].includes(body.role.toUpperCase())) {
    errors.push("Role must be either CUSTOMER or ADMIN");
  }
  return errors;
}

export function validateLogin(body) {
  const errors = [];
  if (!body.email || typeof body.email !== "string" || !body.email.includes("@")) {
    errors.push("Valid email is required");
  }
  if (!body.password || typeof body.password !== "string") {
    errors.push("Password is required");
  }
  return errors;
}

export function validateBook(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.title !== undefined) {
    if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push("Book title is required");
    }
  }
  if (!isUpdate || body.isbn !== undefined) {
    if (!body.isbn || typeof body.isbn !== "string" || body.isbn.trim().length === 0) {
      errors.push("Valid ISBN is required");
    }
  }
  if (!isUpdate || body.description !== undefined) {
    if (!body.description || typeof body.description !== "string") {
      errors.push("Book description is required");
    }
  }
  if (!isUpdate || body.price !== undefined) {
    const priceNum = Number(body.price);
    if (isNaN(priceNum) || priceNum < 0) {
      errors.push("Price must be a non-negative number");
    }
  }
  if (!isUpdate || body.stock !== undefined) {
    const stockNum = Number(body.stock);
    if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      errors.push("Stock must be a non-negative integer");
    }
  }
  if (!isUpdate || body.authorId !== undefined) {
    if (!body.authorId || typeof body.authorId !== "string") {
      errors.push("Valid authorId is required");
    }
  }
  if (!isUpdate || body.categoryId !== undefined) {
    if (!body.categoryId || typeof body.categoryId !== "string") {
      errors.push("Valid categoryId is required");
    }
  }
  return errors;
}

export function validateAuthor(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      errors.push("Author name is required");
    }
  }
  return errors;
}

export function validateCategory(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      errors.push("Category name is required");
    }
  }
  return errors;
}

export function validateCartItem(body) {
  const errors = [];
  if (!body.bookId || typeof body.bookId !== "string") {
    errors.push("Valid bookId is required");
  }
  if (body.quantity !== undefined) {
    const q = Number(body.quantity);
    if (isNaN(q) || q < 1 || !Number.isInteger(q)) {
      errors.push("Quantity must be a positive integer >= 1");
    }
  }
  return errors;
}

export function validateCheckout(body) {
  const errors = [];
  if (!body.shippingAddress || typeof body.shippingAddress !== "string" || body.shippingAddress.trim().length === 0) {
    errors.push("Shipping address is required for checkout");
  }
  return errors;
}

export function validateReview(body) {
  const errors = [];
  const ratingNum = Number(body.rating);
  if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5 || !Number.isInteger(ratingNum)) {
    errors.push("Rating must be an integer between 1 and 5");
  }
  if (!body.comment || typeof body.comment !== "string" || body.comment.trim().length === 0) {
    errors.push("Review comment is required");
  }
  return errors;
}
