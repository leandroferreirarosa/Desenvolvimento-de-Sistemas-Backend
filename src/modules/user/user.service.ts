import { prisma } from "../../lib/prisma.js"
import admin from "../../lib/firebase-admin.js"

export async function getUsersService() {
  const users = await prisma.user.findMany({
    where: { active: true },
  })
  return users
}

export async function getUserByIdService(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
  })
  return user
}

export async function getUserByFirebaseIdService(firebaseId: string) {
  const user = await prisma.user.findUnique({
    where: { firebaseId },
  })
  return user
}

export async function deactivateUserService(id: string) {
  const user = await prisma.user.update({
    where: { id },
    data: { active: false },
  })
  return user
}

export async function activateUserService(id: string) {
  const user = await prisma.user.update({
    where: { id },
    data: { active: true },
  })
  return user
}

export async function updateUserService(
  id: string,
  data: {
    name?: string
    email?: string
    cpf?: string
    phone?: string
  },
) {
  const user = await prisma.user.findUnique({ where: { id: id } })
  if (!user) throw new Error("Usuário não encontrado.")

  if (data.email && data.email !== user.email) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    })
    if (existing) throw new Error("EMAIL_JA_CADASTRADO")
  }

  if (data.phone && data.phone !== user.phone) {
    const existing = await prisma.user.findUnique({
      where: { phone: data.phone },
    })
    if (existing) throw new Error("PHONE_JA_CADASTRADO")
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.email && { email: data.email }),
      ...(data.cpf && { cpf: data.cpf }),
      ...(data.phone && { phone: data.phone }),
    },
  })

  return updatedUser
}

export async function deleteUserbyIdService(id: string) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new Error("Usuário não encontrado!")

  if (user.firebaseId) {
    await admin.auth().deleteUser(user.firebaseId)
  }

  const deletedUser = await prisma.user.delete({ where: { id } })

  return deletedUser
}

export async function changeUserRoleService(id: string) {
  const user = await prisma.user.findUnique({
    where: { id: id },
  })

  if (user?.role === "CLIENT") {
    const updateToAdmin = await prisma.user.update({
      where: { id: id },
      data: { role: "STORE_OWNER" },
    })
    return updateToAdmin
  }

  if (user?.role === "STORE_OWNER") {
    const updateToCliente = await prisma.user.update({
      where: { id: id },
      data: { role: "CLIENT" },
    })
    return updateToCliente
  }
  return user
}