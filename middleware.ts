import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const STUDENT_ONLY = ["/dashboard/student"];
const TEACHER_ONLY = ["/dashboard/teacher", "/assignments/create"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Skip static / public
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Protect dashboards
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/assignments")
  ) {
    if (!token) {
      const url = new URL("/login", req.url);
      return NextResponse.redirect(url);
    }
    const role = (token as any)?.role;

    // Teacher-only pages
    if (
      TEACHER_ONLY.some((p) => pathname.startsWith(p)) &&
      role !== "teacher"
    ) {
      return NextResponse.redirect(new URL("/dashboard/student", req.url));
    }
    // Student-only pages
    if (
      STUDENT_ONLY.some((p) => pathname.startsWith(p)) &&
      role !== "student"
    ) {
      return NextResponse.redirect(new URL("/dashboard/teacher", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/assignments/:path*"],
};
