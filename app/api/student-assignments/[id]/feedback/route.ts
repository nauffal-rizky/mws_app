import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { safeJson } from "@/utils/safeJson";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  // 1. Check session
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });
  }

  if (session.user.role !== "teacher") {
    return new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });
  }

  // 2. Parse request body
  const body = await req.json();
  const { comment, attachmentUrl } = body;
  if (!comment) {
    return new Response(JSON.stringify({ message: "Comment is required" }), {
      status: 400,
    });
  }

  // 3. Parse studentAssignmentId from route params
  const studentAssignmentId = Number((await params).id);
  if (isNaN(studentAssignmentId)) {
    return new Response(JSON.stringify({ message: "Invalid ID" }), {
      status: 400,
    });
  }

  // 4. Get the studentAssignment and its student
  const studentAssignment = await prisma.studentAssignment.findUnique({
    where: { id: studentAssignmentId },
    select: { studentId: true },
  });

  if (!studentAssignment) {
    return new Response(
      JSON.stringify({ message: "StudentAssignment not found" }),
      {
        status: 404,
      }
    );
  }

  try {
    // 5. Create feedback properly with all required relations
    const feedback = await prisma.feedback.create({
      data: {
        comment,
        attachmentUrl: attachmentUrl || null,
        teacherId: BigInt(session.user.id),
        studentId: studentAssignment.studentId,
        studentAssignmentId,
      },
    });

    return new Response(JSON.stringify(safeJson(feedback)), { status: 201 });
  } catch (error: any) {
    console.error("Feedback creation error:", error);
    return new Response(
      JSON.stringify({
        message: "Error creating feedback",
        error: error.message,
      }),
      { status: 500 }
    );
  }
}
