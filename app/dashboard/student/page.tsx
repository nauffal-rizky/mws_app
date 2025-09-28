"use client";

import useSWR from "swr";
import { useSession } from "next-auth/react";
import AssignmentCard from "@/components/AssignmentCard";
import { Session } from "next-auth";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Assignment {
  percentCompleted?: number;
  id: string;
  description?: string;
  title?: string;
  [key: string]: unknown;
}

interface StudentAssignment {
  id: string;
  percentCompleted?: number;
  assignment: Assignment;
  [key: string]: unknown;
}

export default function StudentDashboard() {
  const { data: session } = useSession();

  const { data: sAssignments, mutate } = useSWR(
    "/api/student-assignments",
    fetcher
  );

  type Assignment = {
    percentCompleted?: number;
    id: string;
    [key: string]: unknown;
  };

  const overall =
    sAssignments && sAssignments.length
      ? Math.round(
          sAssignments.reduce(
            (a: number, b: Assignment) => a + (b.percentCompleted ?? 0),
            0
          ) / sAssignments.length
        )
      : 0;

  return (
    <div>
      <h2 className="text-xl mb-3">
        Hello, {(session as Session)?.user?.name}
      </h2>

      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            Overall progress: <strong>{overall}%</strong>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded h-4 mt-2">
          <div
            style={{ width: `${overall}%` }}
            className="h-4 bg-green-500 rounded"
          ></div>
        </div>
      </div>

      <div className="grid gap-4">
        {sAssignments?.length ? (
          sAssignments.map((sa: StudentAssignment) => (
            <AssignmentCard
              key={sa.id}
              sa={{
                ...sa,
                assignment: {
                  ...sa.assignment,
                  title: sa.assignment.title ?? "",
                  description: sa.assignment.description ?? "",
                },
              }}
              onChanged={() => mutate()}
            />
          ))
        ) : (
          <p>No assignments yet.</p>
        )}
      </div>
    </div>
  );
}
