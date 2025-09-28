// /app/api/student-assignments/[id]/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/utils/safeJson";

// GET: fetch one student assignment (with feedbacks included if needed)
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const saId = Number(id);
  if (isNaN(saId)) {
    return Response.json(
      { message: "Invalid studentAssignmentId" },
      { status: 400 }
    );
  }

  try {
    const studentAssignment = await prisma.studentAssignment.findUnique({
      where: { id: saId },
      include: {
        assignment: true,
        student: true,
        feedbacks: {
          include: { teacher: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!studentAssignment) {
      return Response.json({ message: "Not found" }, { status: 404 });
    }

    return Response.json(safeJson(studentAssignment), { status: 200 });
  } catch (error) {
    console.error("Error fetching studentAssignment:", error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// PATCH: update student’s own submission/progress
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const saId = Number(id);
  if (isNaN(saId)) {
    return Response.json(
      { message: "Invalid studentAssignmentId" },
      { status: 400 }
    );
  }

  const body = await req.json();

  try {
    const updated = await prisma.studentAssignment.update({
      where: { id: saId },
      data: {
        status: body.status,
        submissionUrl: body.submissionUrl,
        percentCompleted: body.percentCompleted,
        submittedAt: body.submittedAt ? new Date(body.submittedAt) : undefined,
      },
    });

    return Response.json(safeJson(updated), { status: 200 });
  } catch (error) {
    console.error("Error updating studentAssignment:", error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
