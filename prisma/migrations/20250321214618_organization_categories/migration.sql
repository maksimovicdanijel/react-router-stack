/*
  Warnings:

  - You are about to drop the column `organizationAccountId` on the `category` table. All the data in the column will be lost.
  - Added the required column `organizationId` to the `category` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "category" DROP CONSTRAINT "category_organizationAccountId_fkey";

-- AlterTable
ALTER TABLE "category" DROP COLUMN "organizationAccountId",
ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "category" ADD CONSTRAINT "category_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
