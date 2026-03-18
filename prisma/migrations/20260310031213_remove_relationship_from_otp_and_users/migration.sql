/*
  Warnings:

  - You are about to drop the column `userId` on the `otp_codigos` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "otp_codigos" DROP CONSTRAINT "otp_codigos_userId_fkey";

-- AlterTable
ALTER TABLE "otp_codigos" DROP COLUMN "userId";