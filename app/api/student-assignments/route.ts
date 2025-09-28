import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { safeJson } from "@/utils/safeJson";
import { AssignmentStatus, Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const studentId = url.searchParams.get("studentId");

  const session = await getServerSession(authOptions);
  if (!session)
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });

  if (session.user.role === "student") {
    const items = await prisma.studentAssignment.findMany({
      where: { studentId: Number(session.user.id) },
      orderBy: { id: "desc" },
      include: {
        assignment: true,
        feedbacks: {
          include: { teacher: true },
          orderBy: { createdAt: "desc" },
        },
        student: true,
      },
    });
    return new Response(JSON.stringify(safeJson(items)));
  }

  if (!studentId)
    return new Response(JSON.stringify({ message: "studentId required" }), {
      status: 400,
    });

  const items = await prisma.studentAssignment.findMany({
    where: { studentId: Number(studentId) },
    include: {
      assignment: true,
      feedbacks: { include: { teacher: true }, orderBy: { createdAt: "desc" } },
      student: true,
    },
  });
  return new Response(JSON.stringify(safeJson(items)));
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session)
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });

  const body = await req.json();
  const { id, status, submissionUrl, percentCompleted } = body;

  if (!id)
    return new Response(JSON.stringify({ message: "id required" }), {
      status: 400,
    });

  const sa = await prisma.studentAssignment.findUnique({
    where: { id: Number(id) },
  });
  if (!sa)
    return new Response(JSON.stringify({ message: "Not found" }), {
      status: 404,
    });

  if (
    session.user.role === "student" &&
    Number(session.user.id) !== Number(sa.studentId)
  )
    return new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });

  // Build safe update object
  const data: Prisma.StudentAssignmentUpdateInput = {};

  if (status) {
    if (Object.values(AssignmentStatus).includes(status as AssignmentStatus)) {
      data.status = status as AssignmentStatus;
      if (status === AssignmentStatus.submitted) {
        data.submittedAt = new Date();
      }
    } else {
      return new Response(JSON.stringify({ message: "Invalid status value" }), {
        status: 400,
      });
    }
  }

  if (submissionUrl) data.submissionUrl = submissionUrl;
  if (typeof percentCompleted !== "undefined")
    data.percentCompleted = Number(percentCompleted);

  const updated = await prisma.studentAssignment.update({
    where: { id: Number(id) },
    data,
  });

  return new Response(JSON.stringify(safeJson(updated)));
}
