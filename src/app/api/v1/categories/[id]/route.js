import { requireAdmin } from "../../../../middlewares/auth.middleware.js";
import * as categoryController from "../../../../controllers/category.controller.js";

export async function GET(req, { params }) {
  const { id } = await params;
  return await categoryController.handleGetCategoryById(id);
}

export async function PUT(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await categoryController.handleUpdateCategory(id, req);
}

export async function DELETE(req, { params }) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  return await categoryController.handleDeleteCategory(id);
}
