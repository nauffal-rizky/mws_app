// /app/api/student-assignments/[id]/feedback/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/utils/safeJson";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "teacher") {
    return Response.json(
      { message: "Forbidden: only teachers can give feedback" },
      { status: 403 }
    );
  }

  const studentAssignmentId = Number(id);
  if (isNaN(studentAssignmentId)) {
    return Response.json({ message: "Invalid ID" }, { status: 400 });
  }

  const {
    comment,
    attachmentUrl,
  }: { comment: string; attachmentUrl?: string } = await req.json();

  if (!comment) {
    return Response.json({ message: "Comment is required" }, { status: 400 });
  }

  try {
    const studentAssignment = await prisma.studentAssignment.findUnique({
      where: { id: studentAssignmentId },
      select: { studentId: true },
    });

    if (!studentAssignment) {
      return Response.json(
        { message: "StudentAssignment not found" },
        { status: 404 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        comment,
        attachmentUrl: attachmentUrl || null,
        teacherId: BigInt(session.user.id),
        studentId: studentAssignment.studentId,
        studentAssignmentId,
      },
    });

    return Response.json(safeJson(feedback), { status: 201 });
  } catch (error) {
    console.error("Feedback creation error:", error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
