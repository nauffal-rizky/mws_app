import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/utils/safeJson";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ message: "Unauthorized" });

  if (req.method === "GET") {
    const { classId } = req.query;
    const where: any = {};
    if (classId) where.classId = Number(classId);

    const assignments = await prisma.assignment.findMany({
      where,
      include: { class: true, createdBy: true },
    });

    return res.json(safeJson(assignments));
  }

  if (req.method === "POST") {
    if (session.user.role !== "teacher")
      return res.status(403).json({ message: "Forbidden" });

    const { title, description, dueDate, classId } = req.body;
    if (!title || !classId)
      return res.status(400).json({ message: "title & classId required" });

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

    return res.status(201).json(safeJson(created));
  }

  return res.status(405).end();
}
