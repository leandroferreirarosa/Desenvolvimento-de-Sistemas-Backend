import type { FastifyRequest, FastifyReply } from "fastify"
import {
  getUsersService,
  getUserByIdService,
  getUserByFirebaseIdService,
  deactivateUserService,
  activateUserService,
  updateUserService,
  changeUserRoleService,
  deleteUserbyIdService,
} from "./user.service.js"

// GET
export async function getUsersController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const users = await getUsersService()
    return reply.status(200).send({ users })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao buscar usuários" })
  }
}

export async function getUserByIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const user = await getUserByIdService(id)
    if (!user) {
      return reply.status(404).send({ message: "Usuário não encontrado" })
    }

    return reply.status(200).send({ user })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao buscar usuário" })
  }
}

export async function getuserByFirebaseIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { firebaseId } = request.params as { firebaseId: string }
    const user = await getUserByFirebaseIdService(firebaseId)
    if (!user) {
      return reply.status(404).send({ message: "Usuário não encontrado" })
    }
    return reply.status(200).send({ user })
  } catch (error) {
    return reply
      .status(500)
      .send({ message: "Erro ao buscar usuário pelo Firebase ID" })
  }
}

// POST
export async function deactivateUserController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { firebaseId } = request.params as { firebaseId: string }
    const user = await deactivateUserService(firebaseId)
    return reply
      .status(200)
      .send({ message: "Usuário desativado com sucesso", user })
  } catch (error) {
    return reply
      .status(500)
      .send({ message: "Erro ao desativar usuário", error })
  }
}

export async function activateUserController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { firebaseId } = request.params as { firebaseId: string }
    const user = await activateUserService(firebaseId)
    return reply
      .status(200)
      .send({ message: "Usuário ativado com sucesso", user })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao ativar usuário", error })
  }
}

// PUT
export async function updateUserController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { name, email, cpf, phone } = request.body as {
      name?: string
      email?: string
      cpf?: string
      phone?: string
    }

    const user = await updateUserService(id, {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(cpf !== undefined && { cpf }),
      ...(phone !== undefined && { phone }),
    })
    return reply
      .status(200)
      .send({ message: "Usuário atualizado com sucesso", user })
  } catch (error: any) {
    if (error.message === "Usuário não encontrado") {
      return reply.status(404).send({ error: error.message })
    }
    if (error.message === "EMAIL_JA_CADASTRADO") {
      return reply.status(409).send({ error: "E-mail já cadastrado" })
    }
    if (error.message === "PHONE_JA_CADASTRADO") {
      return reply.status(409).send({ error: "Celular já cadastrado" })
    }
    return reply.status(500).send({ error: "Erro interno do servidor" })
  }
}

export async function changeUserRoleController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { firebaseId } = request.params as { firebaseId: string }
    const user = await changeUserRoleService(firebaseId)
    return reply.status(200).send({
      message: `Função do usuário alterada com sucesso para ${user?.role}`,
      user,
    })
  } catch (error) {
    return reply
      .status(500)
      .send({ message: "Erro ao alterar função do usuário", error })
  }
}

// DELETE
export async function deleteUserByIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const user = await deleteUserbyIdService(id)

    if (!user) {
      return reply.status(404).send({ message: "Usuário não encontrado" })
    }

    return reply
      .status(200)
      .send({ message: "Usuário deletado com sucesso", user })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao deletar usuário", error })
  }
}