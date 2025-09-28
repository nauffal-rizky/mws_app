"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { useState } from "react";

type Feedback = {
  comment: string;
};

type Assignment = {
  id: string | number;
  title: string;
  description: string;
  dueDate?: string;
};

type StudentAssignment = {
  id: string | number;
  assignment: Assignment;
  percentCompleted?: number;
  status?: string;
  feedbacks?: Feedback[];
};

type AssignmentCardProps = {
  sa: StudentAssignment;
  onChanged?: () => void;
};

export default function AssignmentCard({ sa, onChanged }: AssignmentCardProps) {
  const [busy, setBusy] = useState(false);

  const updateProgress = async (delta: number) => {
    const next = Math.max(0, Math.min(100, (sa.percentCompleted ?? 0) + delta));
    setBusy(true);
    const res = await fetch("/api/student-assignments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: sa.id,
        percentCompleted: next,
        status: next === 100 ? "submitted" : "in_progress",
      }),
    });
    setBusy(false);
    if (res.ok) {
      toast.success(`Progress ${next}%`);
      onChanged?.();
    } else {
      toast.error("Gagal update progress");
    }
  };

  const markSubmitted = async () => {
    setBusy(true);
    const res = await fetch("/api/student-assignments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: sa.id,
        status: "submitted",
        percentCompleted: 100,
      }),
    });
    setBusy(false);
    if (res.ok) {
      toast.success("Submitted!");
      onChanged?.();
    } else {
      toast.error("Submit gagal");
    }
  };

  const dueDate = sa.assignment.dueDate
    ? new Date(sa.assignment.dueDate)
    : null;
  const daysLeft = dueDate
    ? Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const dueSoon =
    typeof daysLeft === "number" && daysLeft <= 2 && daysLeft >= 0;

  const lastFeedback = sa.feedbacks?.[0]; // diasumsikan sudah diurutkan desc di API

  return (
    <div className="p-4 border rounded bg-white">
      <div className="flex justify-between items-start gap-3">
        <div>
          <h3 className="font-semibold">{sa.assignment.title}</h3>
          <p className="text-sm text-gray-600">{sa.assignment.description}</p>
          <p className="text-xs text-gray-500">
            Due: {dueDate ? dueDate.toLocaleDateString() : "-"}
            {dueSoon && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded bg-yellow-100 text-yellow-900">
                Due soon
              </span>
            )}
          </p>
          {lastFeedback && (
            <p className="text-xs mt-2">
              <span className="font-medium">Latest feedback:</span>{" "}
              {lastFeedback.comment}
            </p>
          )}
          <Link
            href={`/assignments/${sa.assignment.id}`}
            className="text-blue-600 text-sm mt-2 inline-block"
          >
            Details
          </Link>
        </div>

        <div className="w-48 shrink-0 text-right">
          <div className="font-medium">{sa.percentCompleted}%</div>
          <div className="w-full bg-gray-200 rounded h-2 my-2">
            <div
              style={{ width: `${sa.percentCompleted}%` }}
              className="h-2 bg-green-500 rounded"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => updateProgress(-10)}
              disabled={busy}
              className="px-2 py-1 border rounded text-sm"
            >
              -10%
            </button>
            <button
              onClick={() => updateProgress(+10)}
              disabled={busy}
              className="px-2 py-1 border rounded text-sm"
            >
              +10%
            </button>
          </div>
          <button
            onClick={markSubmitted}
            disabled={busy || sa.status === "submitted"}
            className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm w-full"
          >
            {sa.status === "submitted" ? "Submitted" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
