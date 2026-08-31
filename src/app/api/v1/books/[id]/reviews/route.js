import { requireAuth } from "../../../../../middlewares/auth.middleware.js";
import * as reviewController from "../../../../../controllers/review.controller.js";

export async function GET(req, { params }) {
  const { id } = await params;
  return await reviewController.handleGetReviews(id);
}

export async function POST(req, { params }) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await reviewController.handleSubmitReview(user, id, req);
}
