/*
  Warnings:

  - A unique constraint covering the columns `[subDomain]` on the table `Company` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `industry` to the `Company` table without a default value. This is not possible if the table is not empty.
  - Added the required column `selectedNeed` to the `Company` table without a default value. This is not possible if the table is not empty.
  - Added the required column `size` to the `Company` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subDomain` to the `Company` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."CompanySize" AS ENUM ('ONE_TO_TEN', 'ELEVEN_TO_FIFTY', 'FIFTY_ONE_TO_TWO_HUNDRED', 'TWO_HUNDRED_ONE_TO_FIVE_HUNDRED', 'FIVE_HUNDRED_PLUS');

-- CreateEnum
CREATE TYPE "public"."CompanyIndustry" AS ENUM ('CRYPTO', 'ECOMMERCE', 'SOFTWARE', 'OUTSOURCING', 'HEALTH_TECH', 'FINTECH', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."CompanyRole" AS ENUM ('CEO_OWNER_FOUNDER', 'HR_MANAGER', 'HR_STAFF', 'IT_TECH_MANAGER', 'IT_TECH_STAFF', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."CompanyNeed" AS ENUM ('ONBOARDING_NEW_EMPLOYEES', 'ONLINE_TIME_TRACKING', 'PAYROLL_MANAGEMENT', 'PERFORMANCE_REVIEW', 'REPORTING_ANALYTICS');

-- AlterTable
ALTER TABLE "public"."Company" ADD COLUMN     "industry" "public"."CompanyIndustry" NOT NULL,
ADD COLUMN     "otherIndustry" TEXT,
ADD COLUMN     "selectedNeed" "public"."CompanyNeed" NOT NULL,
ADD COLUMN     "size" "public"."CompanySize" NOT NULL,
ADD COLUMN     "subDomain" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "public"."CompanyOwnerRole" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "companyId" INTEGER NOT NULL,
    "role" "public"."CompanyRole" NOT NULL,
    "otherRole" TEXT,

    CONSTRAINT "CompanyOwnerRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CompanyOwner" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "companyId" INTEGER NOT NULL,

    CONSTRAINT "CompanyOwner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwnerRole_userId_key" ON "public"."CompanyOwnerRole"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwnerRole_companyId_key" ON "public"."CompanyOwnerRole"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwnerRole_userId_companyId_key" ON "public"."CompanyOwnerRole"("userId", "companyId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwner_userId_key" ON "public"."CompanyOwner"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwner_companyId_key" ON "public"."CompanyOwner"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyOwner_userId_companyId_key" ON "public"."CompanyOwner"("userId", "companyId");

-- CreateIndex
CREATE UNIQUE INDEX "Company_subDomain_key" ON "public"."Company"("subDomain");

-- AddForeignKey
ALTER TABLE "public"."CompanyOwnerRole" ADD CONSTRAINT "CompanyOwnerRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CompanyOwnerRole" ADD CONSTRAINT "CompanyOwnerRole_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "public"."Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CompanyOwner" ADD CONSTRAINT "CompanyOwner_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CompanyOwner" ADD CONSTRAINT "CompanyOwner_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "public"."Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
