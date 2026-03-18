import { get } from "node:http"
import {
  createStoreService,
  getStoreByIdService,
  getStoresService,
  getOwnerByStoreIdService,
  updateStoreService,
  deleteStoreService,
} from "./store.service.js"
import type { FastifyRequest, FastifyReply } from "fastify"

// GET
export async function getStoresController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    console.log(request)
    const stores = await getStoresService()
    return reply.status(200).send({ stores })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao buscar lojas" })
  }
}

export async function getStoreByIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const store = await getStoreByIdService(id)
    if (!store) {
      return reply.status(404).send({ message: "Loja não encontrada" })
    }
    return reply.status(200).send({ store })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao buscar loja" })
  }
}

export async function getOwnerByStoreIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { storeId } = request.params as { storeId: string }
    const owner = await getOwnerByStoreIdService(storeId)
    if (!owner) {
      return reply.status(404).send({ message: "Dono da loja não encontrado" })
    }
    return reply.status(200).send({ owner })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao buscar dono da loja" })
  }
}

// POST
export async function createStoreController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { name, cnpj, email, phone } = request.body as {
      name: string
      cnpj: string
      email: string
      phone: string
    }

    const { id: userId } = request.user as { id: string }

    const store = await createStoreService({ userId, name, cnpj, email, phone })

    const newToken = request.server.jwt.sign(
      { id: userId, role: "STORE_OWNER" },
      { expiresIn: "7d" },
    )

    return reply.status(201).send({ store, token: newToken })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao criar loja" })
  }
}

export async function updateStoreController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }

    const { name, cnpj, email, phone, openingHours } = request.body as {
      name?: string
      cnpj?: string
      email?: string
      phone?: string
      openingHours?: string
    }

    const store = await getStoreByIdService(id)

    if (!store) {
      return reply.status(404).send({ message: "Loja não encontrada" })
    }

    if (store.ownerId !== userId) {
      return reply
        .status(403)
        .send({ message: "Sem permissão para atualizar esta loja" })
    }

    await updateStoreService(id, {
      ...(name !== undefined && { name }),
      ...(cnpj !== undefined && { cnpj }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(openingHours !== undefined && { openingHours }),
    })

    return reply.status(200).send({ store })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao atualizar loja" })
  }
}

export async function deleteStoreController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }

    const store = await getStoreByIdService(id)

    if (!store) {
      return reply.status(404).send({ message: "Loja não encontrada" })
    }

    if (store.ownerId !== userId) {
      return reply
        .status(403)
        .send({ message: "Sem permissão para deletar esta loja" })
    }

    await deleteStoreService(id)

    const newToken = request.server.jwt.sign({
      id: userId,
      role: "CLIENT",
      expiresIn: "7d",
    })

    return reply
      .status(200)
      .send({ message: "Loja deletada com sucesso", token: newToken })
  } catch (error) {
    return reply.status(500).send({ message: "Erro ao deletar loja" })
  }
}