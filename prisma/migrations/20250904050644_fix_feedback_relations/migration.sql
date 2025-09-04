/*
  Warnings:

  - Added the required column `studentId` to the `Feedback` table without a default value. This is not possible if the table is not empty.
  - Made the column `comment` on table `feedback` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `feedback` ADD COLUMN `studentId` BIGINT NOT NULL,
    MODIFY `comment` VARCHAR(191) NOT NULL;

-- AddForeignKey
ALTER TABLE `Feedback` ADD CONSTRAINT `Feedback_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
