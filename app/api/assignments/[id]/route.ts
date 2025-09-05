import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { safeJson } from "@/utils/safeJson";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session)
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });

  const id = Number(new URL(req.url).pathname.split("/").pop());
  const assignment = await prisma.assignment.findUnique({
    where: { id },
    include: {
      class: true,
      createdBy: true,
      studentAssignments: {
        include: {
          student: true,
          feedbacks: {
            include: { teacher: true },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!assignment)
    return new Response(JSON.stringify({ message: "Not found" }), {
      status: 404,
    });
  return new Response(JSON.stringify(safeJson(assignment)));
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "teacher")
    return new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });

  const id = Number(new URL(req.url).pathname.split("/").pop());
  const body = await req.json();
  const { title, description, dueDate } = body;

  const updated = await prisma.assignment.update({
    where: { id },
    data: { title, description, dueDate: dueDate ? new Date(dueDate) : null },
  });
  return new Response(JSON.stringify(safeJson(updated)));
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "teacher")
    return new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });

  const id = Number(new URL(req.url).pathname.split("/").pop());
  await prisma.assignment.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
