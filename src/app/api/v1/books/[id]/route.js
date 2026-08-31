import { requireAdmin } from "../../../../middlewares/auth.middleware.js";
import * as bookController from "../../../../controllers/book.controller.js";

export async function GET(req, { params }) {
  const { id } = await params;
  return await bookController.handleGetBookById(id);
}

export async function PUT(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await bookController.handleUpdateBook(id, req);
}

export async function DELETE(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await bookController.handleDeleteBook(id);
}
