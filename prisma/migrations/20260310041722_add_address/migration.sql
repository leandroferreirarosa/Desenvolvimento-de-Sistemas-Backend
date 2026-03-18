-- CreateEnum
CREATE TYPE "TipoEndereco" AS ENUM ('CASA', 'TRABALHO');

-- CreateTable
CREATE TABLE "enderecos" (
    "id" TEXT NOT NULL,
    "apelido" "TipoEndereco" NOT NULL DEFAULT 'CASA',
    "cep" TEXT NOT NULL,
    "rua" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "complemento" TEXT,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "estadoUF" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "enderecos_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "enderecos" ADD CONSTRAINT "enderecos_userId_fkey" FOREIGN KEY ("userId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;