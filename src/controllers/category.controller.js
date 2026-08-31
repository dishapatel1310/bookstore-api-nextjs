/**
 * Category Controller — Coordinates category queries & CRUD operations
 */
import * as categoryService from "../services/category.service.js";
import { validateCategoryInput } from "../validators/category.validator.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function handleGetCategories() {
  try {
    const categories = await categoryService.getAllCategories();
    return sendSuccess(categories, "Categories retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleGetCategoryById(idOrSlug) {
  try {
    const category = await categoryService.getCategoryById(idOrSlug);
    return sendSuccess(category, "Category details retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 404);
  }
}

export async function handleCreateCategory(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateCategoryInput(body, false);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const category = await categoryService.createCategory(body);
    return sendSuccess(category, "Category created successfully", 201);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateCategory(id, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateCategoryInput(body, true);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const category = await categoryService.updateCategory(id, body);
    return sendSuccess(category, "Category updated successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleDeleteCategory(id) {
  try {
    await categoryService.deleteCategory(id);
    return sendSuccess(null, "Category deleted successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
