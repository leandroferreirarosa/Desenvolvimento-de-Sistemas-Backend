/*
  Warnings:

  - You are about to drop the column `apelido` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `bairro` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `cidade` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `complemento` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `estadoUF` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `numero` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `rua` on the `enderecos` table. All the data in the column will be lost.
  - You are about to drop the column `ativo` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `tipo` on the `usuarios` table. All the data in the column will be lost.
  - Added the required column `city` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `district` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `latitude` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `longitude` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `number` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `state` to the `enderecos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `street` to the `enderecos` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('CLIENT', 'STORE_OWNER');

-- CreateEnum
CREATE TYPE "AddressType" AS ENUM ('HOUSE', 'WORK');

-- AlterTable
ALTER TABLE "enderecos" DROP COLUMN "apelido",
DROP COLUMN "bairro",
DROP COLUMN "cidade",
DROP COLUMN "complemento",
DROP COLUMN "estadoUF",
DROP COLUMN "numero",
DROP COLUMN "rua",
ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "complement" TEXT,
ADD COLUMN     "district" TEXT NOT NULL,
ADD COLUMN     "label" "AddressType" NOT NULL DEFAULT 'HOUSE',
ADD COLUMN     "latitude" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "longitude" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "number" TEXT NOT NULL,
ADD COLUMN     "state" TEXT NOT NULL,
ADD COLUMN     "street" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "usuarios" DROP COLUMN "ativo",
DROP COLUMN "tipo",
ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'CLIENT';

-- DropEnum
DROP TYPE "TipoEndereco";

-- DropEnum
DROP TYPE "TipoUsuario";

-- CreateTable
CREATE TABLE "lojas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "openingHours" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "logoUrl" TEXT,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lojas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "lojas_cnpj_key" ON "lojas"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "lojas_email_key" ON "lojas"("email");

-- CreateIndex
CREATE UNIQUE INDEX "lojas_phone_key" ON "lojas"("phone");

-- AddForeignKey
ALTER TABLE "lojas" ADD CONSTRAINT "lojas_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;