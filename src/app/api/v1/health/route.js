import { db } from "../../../../config/db.js";
import { sendSuccess, sendError } from "../../../../utils/response.js";

export async function GET() {
  try {
    const booksCount = await db.book.count();
    return sendSuccess(
      {
        status: "online",
        database: "connected",
        booksCount,
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      },
      "Book Store API is operating normally"
    );
  } catch (error) {
    return sendError("Database health check failed: " + error.message, 503);
  }
}
