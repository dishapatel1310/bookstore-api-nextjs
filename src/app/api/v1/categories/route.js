import { requireAdmin } from "../../../middlewares/auth.middleware.js";
import * as categoryController from "../../../controllers/category.controller.js";

export async function GET() {
  return await categoryController.handleGetCategories();
}

export async function POST(req) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  return await categoryController.handleCreateCategory(req);
}
