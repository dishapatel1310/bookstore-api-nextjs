import { requireAdmin } from "../../../middlewares/auth.middleware.js";
import * as authorController from "../../../controllers/author.controller.js";

export async function GET() {
  return await authorController.handleGetAuthors();
}

export async function POST(req) {
  const { user, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  return await authorController.handleCreateAuthor(req);
}
