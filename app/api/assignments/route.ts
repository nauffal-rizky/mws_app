import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { safeJson } from "@/utils/safeJson";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const classId = url.searchParams.get("classId");

  const session = await getServerSession(authOptions);
  if (!session)
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });

  const where: { classId?: number } = {};
  if (classId) where.classId = Number(classId);

  const assignments = await prisma.assignment.findMany({
    where,
    include: { class: true, createdBy: true },
  });

  return new Response(JSON.stringify(safeJson(assignments)));
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session)
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });
  if (session.user.role !== "teacher")
    return new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });

  const body = await req.json();
  const { title, description, dueDate, classId } = body;
  if (!title || !classId)
    return new Response(
      JSON.stringify({ message: "title & classId required" }),
      { status: 400 }
    );

  const created = await prisma.assignment.create({
    data: {
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
      classId: Number(classId),
      createdById: Number(session.user.id),
    },
  });

  const enrollments = await prisma.enrollment.findMany({
    where: { classId: Number(classId) },
  });
  if (enrollments.length) {
    await prisma.studentAssignment.createMany({
      data: enrollments.map((e) => ({
        assignmentId: created.id,
        studentId: e.studentId,
      })),
    });
  }

  return new Response(JSON.stringify(safeJson(created)), { status: 201 });
}
