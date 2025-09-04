"use client";
import { useState } from "react";

export default function StudentAssignments({ assignments }) {
  const [loading, setLoading] = useState(false);

  const markDone = async (assignmentId) => {
    setLoading(true);
    await fetch("/api/submissions/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId, status: "done" }),
    });
    setLoading(false);
    window.location.reload();
  };

  return (
    <div>
      {assignments.map((a) => (
        <div key={a.id} className="p-4 border rounded mb-2">
          <h2 className="font-bold">{a.title}</h2>
          <p>{a.description}</p>
          <button
            onClick={() => markDone(a.id)}
            disabled={loading}
            className="mt-2 bg-green-500 text-white px-3 py-1 rounded"
          >
            {loading ? "Saving..." : "Mark Done"}
          </button>
        </div>
      ))}
    </div>
  );
}
