-- AlterTable
ALTER TABLE "organization_invite" ADD COLUMN     "organizationAccountId" TEXT;

-- AddForeignKey
ALTER TABLE "organization_invite" ADD CONSTRAINT "organization_invite_organizationAccountId_fkey" FOREIGN KEY ("organizationAccountId") REFERENCES "organization_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
