/**
 * Input Validators for Categories endpoints
 */

export function validateCategoryInput(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      errors.push("Category name is required");
    }
  }

  return errors;
}
