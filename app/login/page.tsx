"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.ok) {
      // Fetch user role from session endpoint
      const sessionRes = await fetch("/api/auth/session");
      const data = await sessionRes.json();
      const role = data?.user?.role;

      if (role === "teacher") router.push("/dashboard/teacher");
      else router.push("/dashboard/student");
    } else {
      alert(
        "Login failed — cek email/password (seed: student@school.test / password123)"
      );
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleLogin}
        className="p-8 bg-white rounded shadow w-full max-w-md"
      >
        <h1 className="text-2xl mb-4">Login MWS</h1>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full px-3 py-2 border rounded"
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          className="w-full px-3 py-2 border rounded mt-2"
        />
        <button className="mt-4 w-full px-3 py-2 bg-blue-600 text-white rounded">
          Login
        </button>
        <p className="text-xs text-gray-500 mt-3">
          Seed users: teacher@school.test / student@school.test (password123)
        </p>
      </form>
    </div>
  );
}
