/**
 * Category Service — Handles queries & CRUD operations for Book Categories
 */
import { db } from "../config/db.js";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export async function getAllCategories() {
  return await db.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { books: true } },
    },
  });
}

export async function getCategoryById(idOrSlug) {
  const category = await db.category.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      books: {
        include: {
          author: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  return category;
}

export async function createCategory({ name, slug, description }) {
  const categorySlug = slug ? slugify(slug) : slugify(name);

  const existing = await db.category.findFirst({
    where: {
      OR: [{ name: name.trim() }, { slug: categorySlug }],
    },
  });

  if (existing) {
    const error = new Error("A category with this name or slug already exists");
    error.statusCode = 409;
    throw error;
  }

  return await db.category.create({
    data: {
      name: name.trim(),
      slug: categorySlug,
      description: description ? description.trim() : null,
    },
  });
}

export async function updateCategory(id, { name, slug, description }) {
  const existing = await db.category.findUnique({ where: { id } });
  if (!existing) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  const updateData = {};
  if (name !== undefined) updateData.name = name.trim();
  if (slug !== undefined) updateData.slug = slugify(slug);
  if (description !== undefined) updateData.description = description ? description.trim() : null;

  return await db.category.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteCategory(id) {
  const existing = await db.category.findUnique({ where: { id } });
  if (!existing) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  await db.category.delete({ where: { id } });
  return true;
}
