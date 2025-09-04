import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import prisma from "@/lib/prisma";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== "teacher")
    return res.status(403).json({ error: "Forbidden" });

  const { studentId, assignmentId, comment } = req.body;

  try {
    const feedback = await prisma.feedback.create({
      data: {
        studentId,
        assignmentId,
        teacherId: session.user.id,
        comment,
      },
    });
    return res.json(feedback);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
