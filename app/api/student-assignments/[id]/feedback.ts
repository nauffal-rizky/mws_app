import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { safeJson } from "@/utils/safeJson";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const saId = Number(req.query.id);
  if (!saId) {
    return res.status(400).json({ message: "Invalid studentAssignmentId" });
  }

  if (req.method === "GET") {
    try {
      const feedbacks = await prisma.feedback.findMany({
        where: { studentAssignmentId: saId },
        include: { teacher: true },
        orderBy: { createdAt: "desc" },
      });
      return res.json(safeJson(feedbacks));
    } catch (e) {
      return res
        .status(500)
        .json({ message: "Error fetching feedback", error: e });
    }
  }

  if (req.method === "POST") {
    if ((session.user as any).role !== "teacher") {
      return res
        .status(403)
        .json({ message: "Forbidden: only teachers can add feedback" });
    }

    const { comment, attachmentUrl } = req.body;
    if (!comment) {
      return res.status(400).json({ message: "Comment is required" });
    }

    try {
      const created = await prisma.feedback.create({
        data: {
          studentAssignmentId: saId,
          teacherId: BigInt(session.user.id),
          studentId: (
            await prisma.studentAssignment.findUnique({
              where: { id: saId },
              select: { studentId: true },
            })
          )?.studentId as bigint,
          comment,
          attachmentUrl: attachmentUrl || null,
        },
      });

      return res.status(201).json(safeJson(created));
    } catch (e) {
      return res
        .status(500)
        .json({ message: "Error creating feedback", error: e });
    }
  }

  return res.status(405).end();
}
