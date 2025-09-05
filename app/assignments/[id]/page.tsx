import { prisma } from "@/lib/prisma";
import { safeJson } from "@/utils/safeJson";
import AssignmentDetailClient from "./AssignmentDetailClient";

interface PageProps {
  params: { id: string };
}

export default async function AssignmentDetailPage({ params }: PageProps) {
  const assignmentId = Number((await params).id);

  if (isNaN(assignmentId)) {
    return <p>Invalid assignment ID</p>;
  }

  // Fetch assignment on server
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      class: true,
      createdBy: true,
      studentAssignments: {
        include: {
          student: true,
          feedbacks: {
            orderBy: { createdAt: "desc" },
            include: { teacher: true },
          },
        },
      },
    },
  });

  if (!assignment) {
    return <p>Assignment not found</p>;
  }

  // Pass safe JSON to client component
  return <AssignmentDetailClient assignment={safeJson(assignment)} />;
}
