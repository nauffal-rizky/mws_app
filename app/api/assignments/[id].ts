import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "next-auth/react";
import { safeJson } from "@/utils/safeJson";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ message: "Unauthorized" });

  const id = Number(req.query.id);

  if (req.method === "GET") {
    try {
      const assignment = await prisma.assignment.findUnique({
        where: { id },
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

      if (!assignment) return res.status(404).json({ message: "Not found" });
      return res.json(safeJson(assignment));
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  if (req.method === "PUT") {
    if ((session as any).user.role !== "teacher") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { title, description, dueDate } = req.body;

    try {
      const updated = await prisma.assignment.update({
        where: { id },
        data: {
          title,
          description,
          dueDate: dueDate ? new Date(dueDate) : null,
        },
      });
      return res.json(safeJson(updated));
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  if (req.method === "DELETE") {
    if ((session as any).user.role !== "teacher") {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      await prisma.assignment.delete({ where: { id } });
      return res.status(204).end();
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  return res.status(405).end();
}
