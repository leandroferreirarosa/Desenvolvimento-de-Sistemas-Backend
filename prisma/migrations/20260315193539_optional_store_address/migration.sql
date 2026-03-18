-- AlterTable
ALTER TABLE "enderecos" ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "lojas" ADD COLUMN     "addressId" TEXT;

-- AddForeignKey
ALTER TABLE "lojas" ADD CONSTRAINT "lojas_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "enderecos"("id") ON DELETE CASCADE ON UPDATE CASCADE;