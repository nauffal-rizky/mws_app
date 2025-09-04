import { useRouter } from "next/router";
import useSWR from "swr";
import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useState } from "react";
import toast from "react-hot-toast";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function AssignmentDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { data: assignment, mutate } = useSWR(
    id ? `/api/assignments/${id}` : null,
    fetcher
  );
  const { data: session } = useSession();
  const role = (session as any)?.user?.role;
  const [comment, setComment] = useState("");

  async function handleSubmitFeedback(saId: number) {
    if (!comment) return toast.error("Write a comment first");
    const res = await fetch(`/api/student-assignments/${saId}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment }),
    });
    if (res.ok) {
      setComment("");
      toast.success("Feedback sent");
      mutate();
    } else {
      const err = await res.json();
      toast.error(err.message || "Feedback failed");
    }
  }

  return (
    <Layout>
      {!assignment ? (
        <p>Loading...</p>
      ) : (
        <>
          <h2 className="text-xl font-semibold">{assignment.title}</h2>
          <p className="text-sm text-gray-600">{assignment.description}</p>
          <div className="text-xs text-gray-500 mt-1">
            Due:{" "}
            {assignment.dueDate
              ? new Date(assignment.dueDate).toLocaleDateString()
              : "—"}
          </div>

          <div className="mt-4">
            <h3 className="font-semibold mb-2">Student Submissions</h3>
            {assignment.studentAssignments.map((sa: any) => (
              <div
                key={sa.id}
                className="p-3 border rounded mb-3 bg-white shadow-sm"
              >
                <div className="flex justify-between items-start gap-3">
                  {/* Student info */}
                  <div className="flex-1">
                    <div className="font-medium">{sa.student.fullName}</div>
                    <div className="text-xs text-gray-500">
                      Status: {sa.status}
                    </div>
                    <div className="text-xs text-gray-500">
                      Progress: {sa.percentCompleted}%
                    </div>
                    <div className="text-xs text-gray-500">
                      Submission:{" "}
                      {sa.submissionUrl ? (
                        <a
                          className="text-blue-600 underline"
                          href={sa.submissionUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open
                        </a>
                      ) : (
                        "—"
                      )}
                    </div>

                    {/* Feedback list */}
                    <div className="mt-2">
                      <div className="text-xs font-medium">Feedback:</div>
                      {sa.feedbacks?.length ? (
                        sa.feedbacks.map((f: any) => (
                          <div
                            key={f.id}
                            className="text-xs text-gray-700 mt-1"
                          >
                            [{new Date(f.createdAt).toLocaleString()}]{" "}
                            {f.comment}
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-gray-400">
                          No feedback yet
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Teacher feedback input */}
                  {role === "teacher" && (
                    <div className="w-1/3">
                      <input
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write feedback..."
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                      <button
                        onClick={() => handleSubmitFeedback(sa.id)}
                        className="mt-2 w-full px-3 py-1 bg-green-600 text-white rounded text-sm"
                      >
                        Send Feedback
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  );
}
