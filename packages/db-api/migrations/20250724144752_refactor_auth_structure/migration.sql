/*
  Warnings:

  - You are about to drop the column `password` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `UserAuth` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."AuthProvider" AS ENUM ('GOOGLE');

-- DropForeignKey
ALTER TABLE "public"."UserAuth" DROP CONSTRAINT "UserAuth_userId_fkey";

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "password";

-- DropTable
DROP TABLE "public"."UserAuth";

-- CreateTable
CREATE TABLE "public"."UserSession" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "loginToken" TEXT,
    "refreshToken" TEXT,
    "sessionId" TEXT,
    "loginTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserAuthMethod" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "provider" "public"."AuthProvider" NOT NULL,
    "providerUserId" TEXT NOT NULL,

    CONSTRAINT "UserAuthMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserPassword" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "UserPassword_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserSession_userId_key" ON "public"."UserSession"("userId");

-- CreateIndex
CREATE INDEX "UserSession_loginToken_idx" ON "public"."UserSession"("loginToken");

-- CreateIndex
CREATE INDEX "UserSession_refreshToken_idx" ON "public"."UserSession"("refreshToken");

-- CreateIndex
CREATE INDEX "UserSession_sessionId_idx" ON "public"."UserSession"("sessionId");

-- CreateIndex
CREATE INDEX "UserAuthMethod_userId_idx" ON "public"."UserAuthMethod"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAuthMethod_provider_providerUserId_key" ON "public"."UserAuthMethod"("provider", "providerUserId");

-- CreateIndex
CREATE UNIQUE INDEX "UserPassword_userId_key" ON "public"."UserPassword"("userId");

-- CreateIndex
CREATE INDEX "UserPassword_userId_idx" ON "public"."UserPassword"("userId");

-- AddForeignKey
ALTER TABLE "public"."UserSession" ADD CONSTRAINT "UserSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserAuthMethod" ADD CONSTRAINT "UserAuthMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserPassword" ADD CONSTRAINT "UserPassword_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
