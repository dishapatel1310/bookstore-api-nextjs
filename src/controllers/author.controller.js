/**
 * Author Controller — Coordinates author queries & CRUD operations
 */
import * as authorService from "../services/author.service.js";
import { validateAuthorInput } from "../validators/author.validator.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function handleGetAuthors() {
  try {
    const authors = await authorService.getAllAuthors();
    return sendSuccess(authors, "Authors retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleGetAuthorById(id) {
  try {
    const author = await authorService.getAuthorById(id);
    return sendSuccess(author, "Author details retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 404);
  }
}

export async function handleCreateAuthor(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateAuthorInput(body, false);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const author = await authorService.createAuthor(body);
    return sendSuccess(author, "Author created successfully", 201);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateAuthor(id, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateAuthorInput(body, true);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const author = await authorService.updateAuthor(id, body);
    return sendSuccess(author, "Author updated successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleDeleteAuthor(id) {
  try {
    await authorService.deleteAuthor(id);
    return sendSuccess(null, "Author deleted successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
