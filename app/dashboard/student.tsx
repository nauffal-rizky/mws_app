import useSWR from "swr";
import { useSession } from "next-auth/react";
import Layout from "@/components/Layout";
import AssignmentCard from "@/components/AssignmentCard";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function StudentDashboard() {
  const { data: session } = useSession();
  const { data: sAssignments, mutate } = useSWR(
    "/api/student-assignments",
    fetcher
  );

  const overall =
    sAssignments && sAssignments.length
      ? Math.round(
          sAssignments.reduce(
            (a: number, b: any) => a + (b.percentCompleted ?? 0),
            0
          ) / sAssignments.length
        )
      : 0;

  return (
    <Layout>
      <h2 className="text-xl mb-3">Hello, {(session as any)?.user?.name}</h2>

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
          sAssignments.map((sa: any) => (
            <AssignmentCard key={sa.id} sa={sa} onChanged={() => mutate()} />
          ))
        ) : (
          <p>No assignments yet.</p>
        )}
      </div>
    </Layout>
  );
}
