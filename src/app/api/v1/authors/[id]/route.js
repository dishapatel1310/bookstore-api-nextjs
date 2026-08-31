import { requireAdmin } from "../../../../middlewares/auth.middleware.js";
import * as authorController from "../../../../controllers/author.controller.js";

export async function GET(req, { params }) {
  const { id } = await params;
  return await authorController.handleGetAuthorById(id);
}

export async function PUT(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await authorController.handleUpdateAuthor(id, req);
}

export async function DELETE(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await authorController.handleDeleteAuthor(id);
}
