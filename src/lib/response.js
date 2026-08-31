import { NextResponse } from "next/server";

/**
 * Standard Success Response
 */
export function apiSuccess(data, message = "Success", statusCode = 200, meta = undefined) {
  const body = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    body.meta = meta;
  }

  return NextResponse.json(body, { status: statusCode });
}

/**
 * Standard Paginated Response
 */
export function apiPaginated(items, total, page, limit, message = "Data retrieved successfully") {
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
 * Standard Error Response
 */
export function apiError(message = "An error occurred", statusCode = 500, errors = undefined) {
  const body = {
    success: false,
    message,
  };

  if (errors !== undefined) {
    body.errors = errors;
  }

  return NextResponse.json(body, { status: statusCode });
}
