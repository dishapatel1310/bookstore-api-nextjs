/**
 * Input Validators for Reviews endpoints
 */

export function validateReviewInput(body) {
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
