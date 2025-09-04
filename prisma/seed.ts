import { PrismaClient, UserRole, AssignmentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const pass = await bcrypt.hash("password123", 10);

  // Seed teacher
  const teacher = await prisma.user.create({
    data: {
      email: "teacher@school.test",
      passwordHash: pass,
      fullName: "Teacher Ana",
      role: UserRole.teacher,
    },
  });

  // Seed student
  const student = await prisma.user.create({
    data: {
      email: "student@school.test",
      passwordHash: pass,
      fullName: "Naufal Student",
      role: UserRole.student,
    },
  });

  // Seed admin
  const admin = await prisma.user.create({
    data: {
      email: "admin@school.test",
      passwordHash: pass,
      fullName: "System Admin",
      role: UserRole.admin,
    },
  });

  // Create a class
  const cls = await prisma.class.create({
    data: {
      name: "Grade 8 - Math",
      teacherId: teacher.id,
    },
  });

  // Enroll student in the class
  await prisma.enrollment.create({
    data: {
      classId: cls.id,
      studentId: student.id,
    },
  });

  // Create assignment
  const asm = await prisma.assignment.create({
    data: {
      classId: cls.id,
      title: "Algebra HW",
      description: "Kerjakan soal 1-10 dan upload jawaban.",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: teacher.id,
    },
  });

  // Link student with assignment
  const studAsm = await prisma.studentAssignment.create({
    data: {
      assignmentId: asm.id,
      studentId: student.id,
      status: AssignmentStatus.not_started,
      percentCompleted: 0,
    },
  });

  // Example feedback
  await prisma.feedback.create({
    data: {
      teacherId: teacher.id,
      studentId: student.id,
      assignmentId: asm.id,
      comment: "Good luck! Jangan lupa kerjakan tepat waktu.",
    },
  });

  // Example activity log
  await prisma.activityLog.createMany({
    data: [
      {
        userId: teacher.id,
        action: "Created assignment",
        meta: { assignmentId: asm.id },
      },
      {
        userId: student.id,
        action: "Enrolled in class",
        meta: { classId: cls.id },
      },
    ],
  });

  console.log("✅ Seeding complete:");
  console.log({ teacher, student, admin, cls, asm, studAsm });
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
