import { requireAdmin } from "../../../../middlewares/auth.middleware.js";
import * as bookController from "../../../../controllers/book.controller.js";

export async function GET(req) {
  return await bookController.handleGetBooks(req);
}

export async function POST(req) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  return await bookController.handleCreateBook(req);
}
