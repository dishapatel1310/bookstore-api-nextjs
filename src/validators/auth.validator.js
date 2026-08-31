/**
 * Input Validators for Authentication endpoints
 */

export function validateRegisterInput(body) {
  const errors = [];

  if (!body.email || typeof body.email !== "string" || !body.email.includes("@")) {
    errors.push("A valid email address is required (e.g. user@example.com)");
  }

  if (!body.password || typeof body.password !== "string" || body.password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }

  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    errors.push("Full name is required");
  }

  if (body.role && !["CUSTOMER", "ADMIN"].includes(body.role.toUpperCase())) {
    errors.push("Role must be either 'CUSTOMER' or 'ADMIN'");
  }

  return errors;
}

export function validateLoginInput(body) {
  const errors = [];

  if (!body.email || typeof body.email !== "string" || !body.email.includes("@")) {
    errors.push("A valid email address is required");
  }

  if (!body.password || typeof body.password !== "string" || body.password.length === 0) {
    errors.push("Password is required");
  }

  return errors;
}
