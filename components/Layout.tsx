"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

type User = {
  name?: string;
  role?: string;
  [key: string]: unknown;
};

type Session = {
  user?: User;
  [key: string]: unknown;
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession<Session>();
  const role = session?.user?.role;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          {/* Brand */}
          <Link href="/" className="font-bold text-lg">
            MWS Integral
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-4 text-sm">
            {role === "student" && (
              <Link href="/dashboard/student" className="hover:underline">
                Student
              </Link>
            )}
            {role === "teacher" && (
              <>
                <Link href="/dashboard/teacher" className="hover:underline">
                  Teacher
                </Link>
                <Link href="/assignments/" className="hover:underline">
                  Create
                </Link>
              </>
            )}

            {session?.user ? (
              <>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  {session?.user?.name} ({role})
                </span>
                <button
                  onClick={() => {
                    signOut();
                    window.location.href = "/";
                  }}
                  className="px-3 py-1 border rounded hover:bg-gray-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1 border rounded hover:bg-gray-100"
              >
                Login
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-4">{children}</main>
    </div>
  );
}
