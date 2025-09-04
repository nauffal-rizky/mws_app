"use client";
import { useState } from "react";

export default function FeedbackForm({ studentId, assignmentId }) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submitFeedback = async () => {
    setLoading(true);
    await fetch("/api/feedback/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, assignmentId, comment }),
    });
    setLoading(false);
    setComment("");
    alert("Feedback sent!");
  };

  return (
    <div className="p-3 border rounded mt-2">
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full border p-2 rounded"
        placeholder="Write feedback..."
      />
      <button
        onClick={submitFeedback}
        disabled={loading}
        className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
      >
        {loading ? "Sending..." : "Send Feedback"}
      </button>
    </div>
  );
}
