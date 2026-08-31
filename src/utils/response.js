/**
 * Standardized API Response Helpers
 * 
 * Ensures all API endpoints return consistent, easy-to-parse JSON responses:
 * - Success: { success: true, message: "...", data: ... }
 * - Paginated: { success: true, message: "...", data: [...], pagination: { ... } }
 * - Error: { success: false, message: "...", errors: [...] }
 */
import { NextResponse } from "next/server";

/**
 * Return a successful JSON response
 * @param {*} data - Payload to return to client
 * @param {string} message - Human-readable success message
 * @param {number} statusCode - HTTP status code (200, 201, etc.)
 */
export function sendSuccess(data, message = "Operation successful", statusCode = 200) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status: statusCode }
  );
}

/**
 * Return a paginated JSON response with metadata (page, total, totalPages)
 * @param {Array} items - List of items for current page
 * @param {number} total - Total number of matching items in database
 * @param {number} page - Current page number
 * @param {number} limit - Items per page limit
 * @param {string} message - Success message
 */
export function sendPaginated(items, total, page, limit, message = "Data retrieved successfully") {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return NextResponse.json(
    {
      success: true,
      message,
      data: items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
    },
    { status: 200 }
  );
}

/**
 * Return a standardized error JSON response
 * @param {string} message - Error description message
 * @param {number} statusCode - HTTP error code (400, 401, 403, 404, 409, 500)
 * @param {Array|object} errors - Detailed validation errors if any
 */
export function sendError(message = "An error occurred", statusCode = 500, errors = undefined) {
  const responseBody = {
    success: false,
    message,
  };

  if (errors !== undefined) {
    responseBody.errors = errors;
  }

  return NextResponse.json(responseBody, { status: statusCode });
}
