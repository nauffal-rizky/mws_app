// /lib/prisma.ts
import { PrismaClient } from "@prisma/client";

declare global {
  // Gunakan `var` agar bisa attach ke objek global tanpa error typing
  // Pastikan hanya ada satu PrismaClient aktif di dev (hot reload).
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Gunakan singleton pattern
export const prisma =
  global.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

// Simpan instance ke global di mode development untuk mencegah multiple instance
if (process.env.NODE_ENV === "development") {
  global.prisma = prisma;
}
