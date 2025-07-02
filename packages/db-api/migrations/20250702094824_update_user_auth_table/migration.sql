/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `UserAuth` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."UserAuth" DROP COLUMN "expiresAt",
ADD COLUMN     "loginTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "refreshTokenExpiresAt" TIMESTAMP(3);
