/**
 * Input Validators for Authors endpoints
 */

export function validateAuthorInput(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      errors.push("Author name is required");
    }
  }

  return errors;
}
