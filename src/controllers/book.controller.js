/**
 * Book Controller — Coordinates book listing, search, filtering, and CRUD operations
 */
import * as bookService from "../services/book.service.js";
import { validateBookInput } from "../validators/book.validator.js";
import { sendSuccess, sendPaginated, sendError } from "../utils/response.js";

export async function handleGetBooks(req) {
  try {
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const q = searchParams.get("q") || "";
    const category = searchParams.get("category");
    const author = searchParams.get("author");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const inStock = searchParams.get("inStock");
    const featured = searchParams.get("featured");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const order = searchParams.get("order") || "desc";

    const { books, total } = await bookService.getBooks({
      page,
      limit,
      q,
      category,
      author,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sortBy,
      order,
    });

    return sendPaginated(books, total, page, limit, "Books retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleGetBookById(idOrIsbn) {
  try {
    const book = await bookService.getBookById(idOrIsbn);
    return sendSuccess(book, "Book details retrieved successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 404);
  }
}

export async function handleCreateBook(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateBookInput(body, false);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const createdBook = await bookService.createBook(body);
    return sendSuccess(createdBook, "Book created successfully", 201);
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleUpdateBook(id, req) {
  try {
    const body = await req.json().catch(() => ({}));
    const errors = validateBookInput(body, true);

    if (errors.length > 0) {
      return sendError("Validation failed", 400, errors);
    }

    const updatedBook = await bookService.updateBook(id, body);
    return sendSuccess(updatedBook, "Book updated successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}

export async function handleDeleteBook(id) {
  try {
    await bookService.deleteBook(id);
    return sendSuccess(null, "Book deleted successfully");
  } catch (error) {
    return sendError(error.message, error.statusCode || 500);
  }
}
