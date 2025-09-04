import { useState } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import Layout from "@/components/Layout";
import toast from "react-hot-toast";

export default function CreateAssignment() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [classId, setClassId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);

  // Loading state while checking session
  if (status === "loading") {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  // Block if not logged in
  if (!session) {
    return (
      <Layout>
        <p className="text-red-600">
          You must be logged in to create assignments.
        </p>
      </Layout>
    );
  }

  // Block if role is not teacher
  if (session.user.role !== "teacher") {
    return (
      <Layout>
        <p className="text-red-600">Only teachers can create assignments.</p>
      </Layout>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          classId: Number(classId),
          dueDate,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create assignment");
      }

      toast.success("Assignment created successfully!");
      router.push("/dashboard/teacher");
    } catch (err: any) {
      toast.error("Create failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <h2 className="text-xl mb-4">Create Assignment</h2>
      <form
        onSubmit={handleSubmit}
        className="max-w-xl bg-white p-4 rounded shadow"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full px-3 py-2 border rounded mb-2"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full px-3 py-2 border rounded mb-2"
          required
        />
        <input
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          placeholder="Class ID (e.g. 1)"
          className="w-full px-3 py-2 border rounded mb-2"
          required
        />
        <input
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          type="date"
          className="w-full px-3 py-2 border rounded mb-2"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className={`px-4 py-2 text-white rounded ${
            loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Creating..." : "Create"}
        </button>
      </form>
    </Layout>
  );
}
