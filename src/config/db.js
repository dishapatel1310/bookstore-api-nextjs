/**
 * Database Configuration & Connection Client (Prisma + SQLite)
 * 
 * This file creates and exports a single shared instance of PrismaClient
 * to communicate with the SQLite database.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export default db;
