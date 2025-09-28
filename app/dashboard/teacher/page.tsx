"use client";

import useSWR from "swr";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { Session } from "next-auth";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate?: string;
}

interface StudentProgress {
  id: number;
  assignment: Assignment;
  percentCompleted: number;
  status: string;
}

export default function TeacherDashboard() {
  const { data: session } = useSession() as { data: Session | null };

  const { data: assignments } = useSWR("/api/assignments", fetcher);

  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const { data: studentProgress } = useSWR(
    selectedStudent
      ? `/api/student-assignments?studentId=${selectedStudent}`
      : null,
    fetcher
  );

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <h2>Teacher Dashboard — {session?.user?.name}</h2>
        <Link
          href="/assignments/create"
          className="px-3 py-2 bg-blue-600 text-white rounded"
        >
          Create Assignment
        </Link>
      </div>

      {/* Teacher assignments */}
      <div className="mt-6">
        <h3 className="font-semibold mb-2">Your Assignments</h3>
        {assignments?.length ? (
          assignments.map((a: Assignment) => (
            <div key={a.id} className="p-4 border rounded mb-3 bg-white">
              <div className="flex justify-between">
                <div>
                  <h4 className="font-semibold">{a.title}</h4>
                  <p className="text-sm text-gray-600">{a.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm">
                    Due:{" "}
                    {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "-"}
                  </div>
                  <Link
                    href={`/assignments/${a.id}`}
                    className="text-blue-600 text-sm"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No assignments yet.</p>
        )}
      </div>

      {/* Student progress */}
      <div className="mt-8">
        <h3 className="font-semibold mb-2">Check Student Progress</h3>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Enter studentId"
            className="border rounded px-2 py-1"
            onChange={(e) =>
              setSelectedStudent(e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>

        {selectedStudent && (
          <div className="mt-4">
            <h4 className="font-medium">
              Progress for student #{selectedStudent}
            </h4>
            {studentProgress?.length ? (
              studentProgress.map((p: StudentProgress) => (
                <div
                  key={p.id}
                  className="p-3 border rounded mb-2 bg-gray-50 text-sm"
                >
                  <div className="flex justify-between">
                    <span>{p.assignment.title}</span>
                    <span>{p.percentCompleted}%</span>
                  </div>
                  <div>Status: {p.status}</div>
                </div>
              ))
            ) : (
              <p>No progress records yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
