import { prisma } from "../../lib/prisma.js"
import {
  validateCNPJ,
  validateEmail,
  validatePhone,
} from "../../lib/validates.js"

export async function getStoresService() {
  const stores = await prisma.store.findMany({
    where: { active: true },
  })
  return stores
}

export async function getStoreByIdService(id: string) {
  const store = await prisma.store.findUnique({
    where: { id },
  })
  return store
}
export async function getOwnerByStoreIdService(storeId: string) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    include: { owner: true },
  })
  return store?.owner
}

// criar loja, já tendo conta de cliente.
export async function createStoreService(data: {
  userId: string
  name: string
  cnpj: string
  email: string
  phone: string
}) {
  if (!validateCNPJ(data.cnpj)) throw new Error("CNPJ_INVÁLIDO")
  if (!validateEmail(data.email)) throw new Error("EMAIL_INVÁLIDO")
  if (!validatePhone(data.phone)) throw new Error("TELEFONE_INVÁLIDO")

  const existingCNPJ = await prisma.store.findUnique({
    where: { cnpj: data.cnpj },
  })
  if (existingCNPJ) throw new Error("CNPJ_JA_CADASTRADO")

  const existingEmail = await prisma.store.findUnique({
    where: { email: data.email },
  })
  if (existingEmail) throw new Error("EMAIL_JA_CADASTRADO")

  const store = await prisma.store.create({
    data: {
      ownerId: data.userId,
      name: data.name,
      cnpj: data.cnpj,
      email: data.email,
      phone: data.phone,
    },
  })

  await prisma.user.update({
    where: { id: data.userId },
    data: { role: "STORE_OWNER" },
  })
  return store
}

export async function updateStoreService(
  id: string,
  data: {
    name?: string
    cnpj?: string
    email?: string
    phone?: string
  },
) {
  if (data.cnpj) {
    const cnpjValid = validateCNPJ(data.cnpj)
    if (!cnpjValid) {
      throw new Error("CNPJ_INVÁLIDO")
    }
  }
  if (data.email) {
    const emailValid = validateEmail(data.email)
    if (!emailValid) {
      throw new Error("EMAIL_INVÁLIDO")
    }
  }
  if (data.phone) {
    const phoneValid = validatePhone(data.phone)
    if (!phoneValid) {
      throw new Error("TELEFONE_INVÁLIDO")
    }
  }

  const existingStore = await prisma.store.findUnique({
    where: { id },
  })
  if (!existingStore) {
    throw new Error("LOJA_NAO_ENCONTRADA")
  }

  if (data.cnpj) {
    const existingCNPJ = await prisma.store.findUnique({
      where: { cnpj: data.cnpj },
    })
    if (existingCNPJ && existingCNPJ.id !== id) {
      throw new Error("CNPJ_JA_CADASTRADO")
    }
  }

  if (data.email) {
    const existingEmail = await prisma.store.findUnique({
      where: { email: data.email },
    })
    if (existingEmail && existingEmail.id !== id) {
      throw new Error("EMAIL_JA_CADASTRADO")
    }
  }

  if (data.phone) {
    const existingPhone = await prisma.store.findUnique({
      where: { phone: data.phone },
    })
    if (existingPhone && existingPhone.id !== id) {
      throw new Error("TELEFONE_JA_CADASTRADO")
    }
  }

  const updatedStore = await prisma.store.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.cnpj && { cnpj: data.cnpj }),
      ...(data.email && { email: data.email }),
      ...(data.phone && { phone: data.phone }),
    },
  })
  return updatedStore
}

export async function deleteStoreService(id: string) {
  const store = await prisma.store.findUnique({
    where: { id },
  })
  if (!store) {
    throw new Error("LOJA_NAO_ENCONTRADA")
  }
  await prisma.store.update({
    where: { id },
    data: { active: false },
  })
  await prisma.user.update({
    where: { id: store.ownerId },
    data: { role: "CLIENT" },
  })

  const deletedStore = await prisma.store.delete({
    where: { id },
  })
  return deletedStore
}