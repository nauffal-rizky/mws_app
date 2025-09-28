"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateAssignmentPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [classId, setClassId] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, dueDate, classId }),
    });

    if (res.ok) router.push("/dashboard/teacher");
    else alert("Failed to create assignment");
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Create Assignment</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <input
          type="text"
          placeholder="Title"
          value={title}
          required
          onChange={(e) => setTitle(e.target.value)}
          className="border rounded px-2 py-1 w-full"
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded px-2 py-1 w-full"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border rounded px-2 py-1 w-full"
        />
        <input
          type="number"
          placeholder="Class ID"
          value={classId}
          required
          onChange={(e) => setClassId(e.target.value)}
          className="border rounded px-2 py-1 w-full"
        />
        <button className="px-3 py-2 bg-blue-600 text-white rounded">
          Create
        </button>
      </form>
    </div>
  );
}
