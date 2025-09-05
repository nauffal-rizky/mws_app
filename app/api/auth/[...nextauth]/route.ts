import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

if (!prisma) throw new Error("PrismaClient not initialized");

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
