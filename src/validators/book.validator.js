/**
 * Input Validators for Books endpoints
 */

export function validateBookInput(body, isUpdate = false) {
  const errors = [];

  // Title validation
  if (!isUpdate || body.title !== undefined) {
    if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push("Book title is required");
    }
  }

  // ISBN validation
  if (!isUpdate || body.isbn !== undefined) {
    if (!body.isbn || typeof body.isbn !== "string" || body.isbn.trim().length === 0) {
      errors.push("Valid ISBN string is required");
    }
  }

  // Description validation
  if (!isUpdate || body.description !== undefined) {
    if (!body.description || typeof body.description !== "string" || body.description.trim().length === 0) {
      errors.push("Book description is required");
    }
  }

  // Price validation
  if (!isUpdate || body.price !== undefined) {
    const priceNum = Number(body.price);
    if (isNaN(priceNum) || priceNum < 0) {
      errors.push("Price must be a valid positive number");
    }
  }

  // Stock validation
  if (!isUpdate || body.stock !== undefined) {
    const stockNum = Number(body.stock);
    if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      errors.push("Stock must be a non-negative integer");
    }
  }

  // Author ID validation
  if (!isUpdate || body.authorId !== undefined) {
    if (!body.authorId || typeof body.authorId !== "string") {
      errors.push("authorId is required and must be a valid ID string");
    }
  }

  // Category ID validation
  if (!isUpdate || body.categoryId !== undefined) {
    if (!body.categoryId || typeof body.categoryId !== "string") {
      errors.push("categoryId is required and must be a valid ID string");
    }
  }

  return errors;
}
