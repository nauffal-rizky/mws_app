import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="p-8 bg-white rounded shadow w-full max-w-xl text-center">
        <h1 className="text-2xl font-semibold mb-4">MWS Integral</h1>
        <p className="mb-6">
          Student Learning Dashboard — Next.js + Prisma + MySQL
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/login"
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}
