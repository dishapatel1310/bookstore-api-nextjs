/**
 * Author Service — Handles queries & CRUD operations for Authors
 */
import { db } from "../config/db.js";

export async function getAllAuthors() {
  return await db.author.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { books: true } },
    },
  });
}

export async function getAuthorById(id) {
  const author = await db.author.findUnique({
    where: { id },
    include: {
      books: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  if (!author) {
    const error = new Error("Author not found");
    error.statusCode = 404;
    throw error;
  }

  return author;
}

export async function createAuthor({ name, bio, photoUrl, nationality }) {
  return await db.author.create({
    data: {
      name: name.trim(),
      bio: bio ? bio.trim() : null,
      photoUrl: photoUrl || null,
      nationality: nationality || null,
    },
  });
}

export async function updateAuthor(id, { name, bio, photoUrl, nationality }) {
  const existing = await db.author.findUnique({ where: { id } });
  if (!existing) {
    const error = new Error("Author not found");
    error.statusCode = 404;
    throw error;
  }

  const updateData = {};
  if (name !== undefined) updateData.name = name.trim();
  if (bio !== undefined) updateData.bio = bio ? bio.trim() : null;
  if (photoUrl !== undefined) updateData.photoUrl = photoUrl || null;
  if (nationality !== undefined) updateData.nationality = nationality || null;

  return await db.author.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteAuthor(id) {
  const existing = await db.author.findUnique({ where: { id } });
  if (!existing) {
    const error = new Error("Author not found");
    error.statusCode = 404;
    throw error;
  }

  await db.author.delete({ where: { id } });
  return true;
}
