/**
 * Order Service — Handles atomic cart checkout, inventory deduction, and order status updates
 */
import { db } from "../config/db.js";

function generateOrderNumber() {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${dateStr}-${randomSuffix}`;
}

export async function getOrders({ userId, isAdmin = false, page = 1, limit = 10, status, filterUserId }) {
  const skip = (page - 1) * limit;
  const where = {};

  if (!isAdmin) {
    where.userId = userId;
  } else if (filterUserId) {
    where.userId = filterUserId;
  }

  if (status) {
    where.status = status.toUpperCase();
  }

  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            book: { select: { id: true, title: true, coverImage: true, isbn: true } },
          },
        },
      },
    }),
  ]);

  return { orders, total, page, limit };
}

export async function getOrderById(orderIdOrNumber, userId, isAdmin = false) {
  const order = await db.order.findFirst({
    where: {
      OR: [{ id: orderIdOrNumber }, { orderNumber: orderIdOrNumber }],
    },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: {
        include: {
          book: {
            select: {
              id: true,
              title: true,
              isbn: true,
              coverImage: true,
              author: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (!isAdmin && order.userId !== userId) {
    const error = new Error("Forbidden: You do not have permission to view this order");
    error.statusCode = 403;
    throw error;
  }

  return order;
}

export async function checkoutCart(user, { shippingAddress, contactPhone, paymentMethod = "CREDIT_CARD", notes }) {
  // 1. Fetch current cart with book details
  const cart = await db.cart.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        include: { book: true },
      },
    },
  });

  if (!cart || !cart.items || cart.items.length === 0) {
    const error = new Error("Cannot checkout an empty cart");
    error.statusCode = 400;
    throw error;
  }

  // 2. Validate stock availability
  for (const item of cart.items) {
    if (item.quantity > item.book.stock) {
      const error = new Error(
        `Insufficient stock for "${item.book.title}". Available: ${item.book.stock}, requested: ${item.quantity}`
      );
      error.statusCode = 400;
      throw error;
    }
  }

  const totalAmount = cart.items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const orderNumber = generateOrderNumber();

  // 3. Atomic transaction: create order, decrement inventory, clear cart
  const newOrder = await db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: user.id,
        status: "PROCESSING",
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        shippingAddress: shippingAddress.trim(),
        contactPhone: contactPhone ? contactPhone.trim() : (user.phone || null),
        paymentMethod,
        paymentStatus: "PAID",
        notes: notes ? notes.trim() : null,
        items: {
          create: cart.items.map((item) => ({
            bookId: item.book.id,
            price: item.book.price,
            quantity: item.quantity,
            subtotal: parseFloat((item.book.price * item.quantity).toFixed(2)),
          })),
        },
      },
      include: {
        items: {
          include: {
            book: { select: { id: true, title: true, isbn: true, coverImage: true } },
          },
        },
      },
    });

    // Decrement stock for each item
    for (const item of cart.items) {
      await tx.book.update({
        where: { id: item.book.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Clear cart items
    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return order;
  });

  return newOrder;
}

export async function updateOrderStatus(orderId, { status, paymentStatus }) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  const updateData = {};

  if (status) {
    const upperStatus = status.toUpperCase();

    // If cancelling, restore inventory stock
    if (upperStatus === "CANCELLED" && order.status !== "CANCELLED") {
      for (const item of order.items) {
        await db.book.update({
          where: { id: item.bookId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    updateData.status = upperStatus;
  }

  if (paymentStatus) {
    updateData.paymentStatus = paymentStatus.toUpperCase();
  }

  return await db.order.update({
    where: { id: orderId },
    data: updateData,
    include: {
      items: {
        include: {
          book: { select: { id: true, title: true } },
        },
      },
    },
  });
}
