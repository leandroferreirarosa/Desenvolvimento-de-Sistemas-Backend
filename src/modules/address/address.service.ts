import { prisma } from "../../lib/prisma.js"

export async function getAddressesService(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  })
}

export async function getAddressByIdService(id: string, userId: string) {
  const address = await prisma.address.findUnique({ where: { id } })
  if (!address) throw new Error("ENDERECO_NAO_ENCONTRADO")
  if (address.userId !== userId) throw new Error("SEM_PERMISSAO")
  return address
}

export async function createAddressService(data: {
  userId: string
  label: string
  cep: string
  street: string
  number: string
  complement?: string
  district: string
  city: string
  state: string
  latitude: number
  longitude: number
}) {
  const count = await prisma.address.count({
    where: { userId: data.userId },
  })

  const isDefault = count === 0

  return prisma.address.create({
    data: {
      userId: data.userId,
      label: data.label as any,
      cep: data.cep,
      street: data.street,
      number: data.number,
      complement: data.complement || null,
      district: data.district,
      city: data.city,
      state: data.state,
      latitude: data.latitude,
      longitude: data.longitude,
      isDefault,
    },
  })
}

export async function updateAddressService(
  id: string,
  userId: string,
  data: {
    label?: string
    cep?: string
    street?: string
    number?: string
    complement?: string
    district?: string
    city?: string
    state?: string
    latitude?: number
    longitude?: number
  },
) {
  const address = await prisma.address.findUnique({ where: { id } })
  if (!address) throw new Error("ENDERECO_NAO_ENCONTRADO")
  if (address.userId !== userId) throw new Error("SEM_PERMISSAO")

  return prisma.address.update({
    where: { id },
    data: {
      ...(data.label !== undefined && { label: data.label as any }),
      ...(data.cep !== undefined && { cep: data.cep }),
      ...(data.street !== undefined && { street: data.street }),
      ...(data.number !== undefined && { number: data.number }),
      ...(data.complement !== undefined && { complement: data.complement }),
      ...(data.district !== undefined && { district: data.district }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.state !== undefined && { state: data.state }),
      ...(data.latitude !== undefined && { latitude: data.latitude }),
      ...(data.longitude !== undefined && { longitude: data.longitude }),
    },
  })
}

export async function deleteAddressService(id: string, userId: string) {
  const address = await prisma.address.findUnique({ where: { id } })
  if (!address) throw new Error("ENDERECO_NAO_ENCONTRADO")
  if (address.userId !== userId) throw new Error("SEM_PERMISSAO")
  if (address.isDefault) throw new Error("NAO_PODE_DELETAR_PADRAO")

  return prisma.address.delete({ where: { id } })
}

export async function setDefaultAddressService(id: string, userId: string) {
  const address = await prisma.address.findUnique({ where: { id } })
  if (!address) throw new Error("ENDERECO_NAO_ENCONTRADO")
  if (address.userId !== userId) throw new Error("SEM_PERMISSAO")

  await prisma.address.updateMany({
    where: { userId, isDefault: true },
    data: { isDefault: false },
  })

  return prisma.address.update({
    where: { id },
    data: { isDefault: true },
  })
}