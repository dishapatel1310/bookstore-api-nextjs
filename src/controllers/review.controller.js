/**
 * Review Controller — Coordinates book reviews and ratings
 */
import * as reviewService from "../services/review.service.js";
import { validateReviewInput } from "../validators/review.validator.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function handleGetReviews(bookId) {
  try {
    const data = await reviewService.getBookReviews(bookId);
    return sendSuccess(data, "Reviews retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleSubmitReview(user, bookId, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateReviewInput(body);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const { review, isUpdated } = await reviewService.submitBookReview(user.id, bookId, body);
    return sendSuccess(
      review,
      isUpdated ? "Review updated successfully" : "Review submitted successfully",
      isUpdated ? 200 : 201
    );
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
