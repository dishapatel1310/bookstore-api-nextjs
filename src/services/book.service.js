/**
 * Book Service — Handles book queries, searching, filtering, and CRUD operations
 */
import { db } from "../config/db.js";

export async function getBooks({
  page = 1,
  limit = 10,
  q = "",
  category,
  author,
  minPrice,
  maxPrice,
  inStock,
  featured,
  sortBy = "createdAt",
  order = "desc",
}) {
  const skip = (page - 1) * limit;
  const where = {};

  // Full-text search across Title, Description, ISBN, and Author Name
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { isbn: { contains: q } },
      { author: { name: { contains: q } } },
    ];
  }

  // Filter by Category (by ID or Slug)
  if (category) {
    where.category = {
      OR: [{ id: category }, { slug: category }],
    };
  }

  // Filter by Author (by ID or Name)
  if (author) {
    where.author = {
      OR: [{ id: author }, { name: { contains: author } }],
    };
  }

  // Price Filters
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined && !isNaN(minPrice)) where.price.gte = Number(minPrice);
    if (maxPrice !== undefined && !isNaN(maxPrice)) where.price.lte = Number(maxPrice);
  }

  // Stock Filter
  if (inStock === "true" || inStock === "1" || inStock === true) {
    where.stock = { gt: 0 };
  }

  // Featured Books Filter
  if (featured === "true" || featured === "1" || featured === true) {
    where.featured = true;
  }

  // Sorting
  let orderBy = {};
  const sortDirection = order === "asc" ? "asc" : "desc";
  if (sortBy === "price") orderBy = { price: sortDirection };
  else if (sortBy === "rating") orderBy = { averageRating: sortDirection };
  else if (sortBy === "title") orderBy = { title: sortDirection };
  else if (sortBy === "reviews") orderBy = { reviewsCount: sortDirection };
  else orderBy = { createdAt: sortDirection };

  const [total, books] = await Promise.all([
    db.book.count({ where }),
    db.book.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        author: { select: { id: true, name: true, nationality: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
  ]);

  return { books, total, page, limit };
}

export async function getBookById(idOrIsbn) {
  const book = await db.book.findFirst({
    where: {
      OR: [{ id: idOrIsbn }, { isbn: idOrIsbn }],
    },
    include: {
      author: true,
      category: true,
      reviews: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!book) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }

  return book;
}

export async function createBook(data) {
  const {
    title,
    isbn,
    description,
    price,
    originalPrice,
    stock,
    coverImage,
    pages,
    publishedYear,
    publisher,
    language,
    featured,
    authorId,
    categoryId,
  } = data;

  // Check unique ISBN
  const existingIsbn = await db.book.findUnique({
    where: { isbn: isbn.trim() },
  });
  if (existingIsbn) {
    const error = new Error("A book with this ISBN already exists");
    error.statusCode = 409;
    throw error;
  }

  // Check author exists
  const authorExists = await db.author.findUnique({ where: { id: authorId } });
  if (!authorExists) {
    const error = new Error("Author not found with given authorId");
    error.statusCode = 404;
    throw error;
  }

  // Check category exists
  const categoryExists = await db.category.findUnique({ where: { id: categoryId } });
  if (!categoryExists) {
    const error = new Error("Category not found with given categoryId");
    error.statusCode = 404;
    throw error;
  }

  const book = await db.book.create({
    data: {
      title: title.trim(),
      isbn: isbn.trim(),
      description: description.trim(),
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      stock: Number(stock),
      coverImage: coverImage || null,
      pages: pages ? parseInt(pages, 10) : null,
      publishedYear: publishedYear ? parseInt(publishedYear, 10) : null,
      publisher: publisher || null,
      language: language || "English",
      featured: Boolean(featured),
      authorId,
      categoryId,
    },
    include: {
      author: true,
      category: true,
    },
  });

  return book;
}

export async function updateBook(id, data) {
  const existingBook = await db.book.findUnique({ where: { id } });
  if (!existingBook) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.isbn && data.isbn !== existingBook.isbn) {
    const duplicateIsbn = await db.book.findUnique({ where: { isbn: data.isbn.trim() } });
    if (duplicateIsbn) {
      const error = new Error("A book with this ISBN already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  const updateData = {};
  if (data.title !== undefined) updateData.title = data.title.trim();
  if (data.isbn !== undefined) updateData.isbn = data.isbn.trim();
  if (data.description !== undefined) updateData.description = data.description.trim();
  if (data.price !== undefined) updateData.price = Number(data.price);
  if (data.originalPrice !== undefined) updateData.originalPrice = data.originalPrice ? Number(data.originalPrice) : null;
  if (data.stock !== undefined) updateData.stock = Number(data.stock);
  if (data.coverImage !== undefined) updateData.coverImage = data.coverImage || null;
  if (data.pages !== undefined) updateData.pages = data.pages ? parseInt(data.pages, 10) : null;
  if (data.publishedYear !== undefined) updateData.publishedYear = data.publishedYear ? parseInt(data.publishedYear, 10) : null;
  if (data.publisher !== undefined) updateData.publisher = data.publisher || null;
  if (data.language !== undefined) updateData.language = data.language || "English";
  if (data.featured !== undefined) updateData.featured = Boolean(data.featured);
  if (data.authorId !== undefined) updateData.authorId = data.authorId;
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;

  const updatedBook = await db.book.update({
    where: { id },
    data: updateData,
    include: {
      author: true,
      category: true,
    },
  });

  return updatedBook;
}

export async function deleteBook(id) {
  const existingBook = await db.book.findUnique({ where: { id } });
  if (!existingBook) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }

  await db.book.delete({ where: { id } });
  return true;
}
