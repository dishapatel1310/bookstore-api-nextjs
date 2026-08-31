/**
 * Review Service — Handles ratings, reviews, and average score recalculation
 */
import { db } from "../config/db.js";

export async function getBookReviews(bookId) {
  const reviews = await db.review.findMany({
    where: { bookId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
      : 0;

  return {
    reviews,
    stats: {
      totalReviews: reviews.length,
      averageRating: parseFloat(averageRating.toFixed(2)),
    },
  };
}

export async function submitBookReview(userId, bookId, { rating, comment }) {
  const book = await db.book.findUnique({ where: { id: bookId } });
  if (!book) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }

  // Check if review already exists for this user and book
  const existingReview = await db.review.findUnique({
    where: {
      userId_bookId: {
        userId,
        bookId,
      },
    },
  });

  let review;
  if (existingReview) {
    review = await db.review.update({
      where: { id: existingReview.id },
      data: {
        rating: parseInt(rating, 10),
        comment: comment.trim(),
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  } else {
    review = await db.review.create({
      data: {
        userId,
        bookId,
        rating: parseInt(rating, 10),
        comment: comment.trim(),
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  }

  // Recalculate and update averageRating and reviewsCount on the Book record
  const allReviews = await db.review.findMany({
    where: { bookId },
    select: { rating: true },
  });

  const totalRatingSum = allReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = totalRatingSum / allReviews.length;

  await db.book.update({
    where: { id: bookId },
    data: {
      averageRating: parseFloat(avgRating.toFixed(2)),
      reviewsCount: allReviews.length,
    },
  });

  return { review, isUpdated: !!existingReview };
}
