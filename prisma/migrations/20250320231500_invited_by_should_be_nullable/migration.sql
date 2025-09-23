-- DropForeignKey
ALTER TABLE "organization_account" DROP CONSTRAINT "organization_account_invitedById_fkey";

-- AlterTable
ALTER TABLE "organization_account" ALTER COLUMN "invitedById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "organization_account" ADD CONSTRAINT "organization_account_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "organization_account"("id") ON DELETE SET NULL ON UPDATE CASCADE;
