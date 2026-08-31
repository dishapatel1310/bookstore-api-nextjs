/**
 * Cart Service — Handles shopping cart items, quantity adjustments, and stock availability
 */
import { db } from "../config/db.js";

export async function getUserCart(userId) {
  let cart = await db.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          book: {
            select: {
              id: true,
              title: true,
              isbn: true,
              price: true,
              originalPrice: true,
              stock: true,
              coverImage: true,
              author: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });

  if (!cart) {
    cart = await db.cart.create({
      data: { userId },
      include: { items: true },
    });
  }

  const items = cart.items || [];
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);

  return {
    cartId: cart.id,
    items,
    totalItems,
    subtotal: parseFloat(subtotal.toFixed(2)),
  };
}

export async function addItemToCart(userId, { bookId, quantity = 1 }) {
  const addQty = Math.max(1, parseInt(quantity, 10));

  const book = await db.book.findUnique({ where: { id: bookId } });
  if (!book) {
    const error = new Error("Book not found");
    error.statusCode = 404;
    throw error;
  }

  if (book.stock < 1) {
    const error = new Error("This book is currently out of stock");
    error.statusCode = 400;
    throw error;
  }

  let cart = await db.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await db.cart.create({ data: { userId } });
  }

  const existingItem = await db.cartItem.findUnique({
    where: {
      cartId_bookId: {
        cartId: cart.id,
        bookId,
      },
    },
  });

  if (existingItem) {
    const newQty = existingItem.quantity + addQty;
    if (newQty > book.stock) {
      const error = new Error(`Cannot add more than available stock (${book.stock})`);
      error.statusCode = 400;
      throw error;
    }

    return await db.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQty },
      include: { book: true },
    });
  }

  if (addQty > book.stock) {
    const error = new Error(`Requested quantity exceeds available stock (${book.stock})`);
    error.statusCode = 400;
    throw error;
  }

  return await db.cartItem.create({
    data: {
      cartId: cart.id,
      bookId,
      quantity: addQty,
    },
    include: { book: true },
  });
}

export async function updateCartItemQuantity(userId, itemId, quantity) {
  const qty = parseInt(quantity, 10);
  if (isNaN(qty) || qty < 1) {
    const error = new Error("Quantity must be a positive integer >= 1");
    error.statusCode = 400;
    throw error;
  }

  const cartItem = await db.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, book: true },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    const error = new Error("Cart item not found");
    error.statusCode = 404;
    throw error;
  }

  if (qty > cartItem.book.stock) {
    const error = new Error(`Cannot set quantity greater than available stock (${cartItem.book.stock})`);
    error.statusCode = 400;
    throw error;
  }

  return await db.cartItem.update({
    where: { id: itemId },
    data: { quantity: qty },
    include: { book: true },
  });
}

export async function removeCartItem(userId, itemId) {
  const cartItem = await db.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    const error = new Error("Cart item not found");
    error.statusCode = 404;
    throw error;
  }

  await db.cartItem.delete({ where: { id: itemId } });
  return true;
}

export async function clearUserCart(userId) {
  const cart = await db.cart.findUnique({ where: { userId } });
  if (cart) {
    await db.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return true;
}
