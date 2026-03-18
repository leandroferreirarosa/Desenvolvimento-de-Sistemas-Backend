import type { FastifyRequest, FastifyReply } from "fastify"
import {
  getAddressesService,
  getAddressByIdService,
  createAddressService,
  updateAddressService,
  deleteAddressService,
  setDefaultAddressService,
} from "./address.service.js"

export async function getAddressesController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id: userId } = request.user as { id: string }
    const addresses = await getAddressesService(userId)
    return reply.send({ addresses })
  } catch (error: any) {
    console.error("[getAddresses] Erro:", error)
    return reply.status(500).send({ error: "Erro ao buscar endereços" })
  }
}

export async function getAddressByIdController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }
    const address = await getAddressByIdService(id, userId)
    return reply.send({ address })
  } catch (error: any) {
    if (error.message === "ENDERECO_NAO_ENCONTRADO")
      return reply.status(404).send({ error: "Endereço não encontrado" })
    if (error.message === "SEM_PERMISSAO")
      return reply.status(403).send({ error: "Sem permissão" })
    return reply.status(500).send({ error: "Erro ao buscar endereço" })
  }
}

export async function createAddressController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id: userId } = request.user as { id: string }
    const {
      label,
      cep,
      street,
      number,
      complement,
      district,
      city,
      state,
      latitude,
      longitude,
    } = request.body as {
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
    }

    const address = await createAddressService({
      userId,
      label,
      cep,
      street,
      number,
      district,
      city,
      state,
      latitude,
      longitude,
      ...(complement !== undefined ? { complement } : {}),
    })

    return reply.status(201).send({ address })
  } catch {
    return reply.status(500).send({ error: "Erro ao criar endereço" })
  }
}

export async function updateAddressController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }
    const body = request.body as {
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
    }

    const address = await updateAddressService(id, userId, body)
    return reply.send({ address })
  } catch (error: any) {
    if (error.message === "ENDERECO_NAO_ENCONTRADO")
      return reply.status(404).send({ error: "Endereço não encontrado" })
    if (error.message === "SEM_PERMISSAO")
      return reply.status(403).send({ error: "Sem permissão" })
    return reply.status(500).send({ error: "Erro ao atualizar endereço" })
  }
}

export async function deleteAddressController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }
    await deleteAddressService(id, userId)
    return reply.send({ message: "Endereço removido com sucesso" })
  } catch (error: any) {
    if (error.message === "ENDERECO_NAO_ENCONTRADO")
      return reply.status(404).send({ error: "Endereço não encontrado" })
    if (error.message === "SEM_PERMISSAO")
      return reply.status(403).send({ error: "Sem permissão" })
    if (error.message === "NAO_PODE_DELETAR_PADRAO")
      return reply
        .status(400)
        .send({ error: "Não é possível remover o endereço padrão" })
    return reply.status(500).send({ error: "Erro ao remover endereço" })
  }
}

export async function setDefaultAddressController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { id } = request.params as { id: string }
    const { id: userId } = request.user as { id: string }
    const address = await setDefaultAddressService(id, userId)
    return reply.send({ address })
  } catch (error: any) {
    if (error.message === "ENDERECO_NAO_ENCONTRADO")
      return reply.status(404).send({ error: "Endereço não encontrado" })
    if (error.message === "SEM_PERMISSAO")
      return reply.status(403).send({ error: "Sem permissão" })
    return reply.status(500).send({ error: "Erro ao definir endereço padrão" })
  }
}