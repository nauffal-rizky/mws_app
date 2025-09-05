# MWS Integral — Student Learning Dashboard

Stack:

- Next.js + TypeScript + Tailwind
- Prisma + MySQL
- NextAuth (Credentials)
- Role-based access: student / teacher

## Run (local, no Docker)

1. MySQL up, buat DB & user (lihat `.env.example`).
2. `npm install`
3. `npx prisma generate`
4. `npx prisma migrate dev --name init`
5. `npm run prisma:seed`
6. `npm run dev`
7. Login:
   - teacher@school.test / password123
   - student@school.test / password123

## Fitur

- Student: lihat assignments, update progress (+/-10%), submit (100%), lihat feedback terbaru.
- Teacher: buat assignments, lihat detail & progress per student, kirim feedback.
- Role guard via `middleware.ts`.

## Deploy

- Vercel + managed MySQL (PlanetScale/RDS).
- Set env, lalu `prisma migrate deploy` terhadap DB produksi.
