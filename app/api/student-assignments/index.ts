// /pages/api/student-assignments/index.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/utils/safeJson";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ message: "Unauthorized" });

  if (req.method === "GET") {
    if (session.user.role === "student") {
      const items = await prisma.studentAssignment.findMany({
        where: { studentId: Number(session.user.id) },
        orderBy: { id: "desc" },
        include: {
          assignment: true,
          feedbacks: {
            orderBy: { createdAt: "desc" },
            include: { teacher: true },
          },
          student: true,
        },
      });
      return res.json(safeJson(items));
    }

    const { studentId } = req.query;
    if (!studentId)
      return res.status(400).json({ message: "studentId required" });

    const items = await prisma.studentAssignment.findMany({
      where: { studentId: Number(studentId) },
      include: {
        assignment: true,
        feedbacks: {
          orderBy: { createdAt: "desc" },
          include: { teacher: true },
        },
        student: true,
      },
    });
    return res.json(safeJson(items));
  }

  if (req.method === "PUT") {
    const { id, status, submissionUrl, content, percentCompleted } = req.body;
    if (!id) return res.status(400).json({ message: "id required" });

    const sa = await prisma.studentAssignment.findUnique({
      where: { id: Number(id) },
    });
    if (!sa) return res.status(404).json({ message: "Not found" });

    if (
      session.user.role === "student" &&
      Number(session.user.id) !== Number(sa.studentId)
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const data: any = {};
    if (status) data.status = status;
    if (submissionUrl) data.submissionUrl = submissionUrl;
    if (content) data.content = content;
    if (typeof percentCompleted !== "undefined")
      data.percentCompleted = Number(percentCompleted);
    if (status === "submitted") data.submittedAt = new Date();

    const updated = await prisma.studentAssignment.update({
      where: { id: Number(id) },
      data,
    });
    return res.json(safeJson(updated));
  }

  return res.status(405).end();
}
