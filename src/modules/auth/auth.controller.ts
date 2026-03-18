import type { FastifyRequest, FastifyReply } from "fastify"
import {
  sendEmailOTPService,
  sendPhoneOTPService,
  registerWithEmailService,
  registerWithPhoneService,
  loginWithEmailService,
  loginWithPhoneService,
  loginSocialService,
  verifyService,
  verifyOTPService,
} from "./auth.service.js"

// OTP
export async function sendEmailOTPController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { email } = request.body as { email: string }
    await sendEmailOTPService(email)
    return reply.send({ message: "Código enviado para o e-mail" })
  } catch (error: any) {
    return reply.status(500).send({ message: "Erro ao enviar código", error })
  }
}

export async function sendPhoneOTPController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { phone } = request.body as { phone: string }
    await sendPhoneOTPService(phone)
    return reply.send({ message: "Código enviado por SMS" })
  } catch {
    return reply.status(500).send({ error: "Erro ao enviar código" })
  }
}

export async function verifyOTPController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { target, code } = request.body as { target: string; code: string }
    await verifyOTPService(target, code)
    return reply.send({ message: "Código válido" })
  } catch (error: any) {
    return reply.status(400).send({ error: error.message })
  }
}

// registro

export async function registerWithEmailController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { emailCode, phoneCode, email, phone, name, cpf } = request.body as {
      emailCode: string
      phoneCode: string
      email: string
      phone: string
      name: string
      cpf?: string
    }

    const user = await registerWithEmailService({
      emailCode,
      phoneCode,
      email,
      phone,
      name,
      ...(cpf !== undefined && { cpf }),
    })

    const token = request.server.jwt.sign(
      { id: user.id, role: user.role },
      { expiresIn: "7d" },
    )

    return reply.status(201).send({
      message: "Conta criada com sucesso",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error: any) {
    if (error.message === "Código inválido ou expirado") {
      return reply.status(400).send({ error: error.message })
    }
    console.error(error)
    return reply.status(500).send({ error: "Ocorreu um erro." })
  }
}

export async function registerWithPhoneController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { phoneCode, phone, name, email, cpf } = request.body as {
      phoneCode: string
      phone: string
      name: string
      email?: string
      cpf?: string
    }

    const user = await registerWithPhoneService({
      phoneCode,
      phone,
      name,
      ...(email !== undefined && { email }),
      ...(cpf !== undefined && { cpf }),
    })
    const token = request.server.jwt.sign(
      { id: user.id, role: user.role },
      { expiresIn: "7d" },
    )

    return reply.status(201).send({
      message: "Conta criada com sucesso",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error: any) {
    if (error.message === "Código inválido ou expirado") {
      return reply.status(400).send({ error: error.message })
    }
    return reply.status(500).send({ error: "Ocorreu um erro." })
  }
}

// login
export async function loginWithEmailController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { email, code } = request.body as { email: string; code: string }
    const user = await loginWithEmailService(email, code)
    const token = request.server.jwt.sign(
      { id: user.id, role: user.role },
      { expiresIn: "7d" },
    )

    return reply.send({
      message: "Login realizado com sucesso",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error: any) {
    if (error.message === "Código inválido ou expirado") {
      return reply.status(400).send({ error: error.message })
    }
    if (error.message === "USUARIO_NAO_CADASTRADO") {
      return reply.status(404).send({
        error: "Usuário não cadastrado",
        code: "USUARIO_NAO_CADASTRADO",
      })
    }
    return reply.status(500).send({ error: "Erro interno do servidor" })
  }
}

export async function loginWithPhoneController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { phone, code } = request.body as { phone: string; code: string }
    const user = await loginWithPhoneService(phone, code)
    const token = request.server.jwt.sign(
      { id: user.id, role: user.role },
      { expiresIn: "7d" },
    )

    return reply.send({
      message: "Login realizado com sucesso",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error: any) {
    if (error.message === "Código inválido ou expirado") {
      return reply.status(400).send({ error: error.message })
    }
    if (error.message === "USUARIO_NAO_CADASTRADO") {
      return reply.status(404).send({
        error: "Usuário não cadastrado",
        code: "USUARIO_NAO_CADASTRADO",
      })
    }
    return reply.status(500).send({ error: "Erro interno do servidor" })
  }
}

// login social
export async function loginSocialController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const { token, name, email } = request.body as {
      token: string
      name: string
      email: string
    }
    const user = await loginSocialService(token, name, email)
    const jwtToken = request.server.jwt.sign(
      { id: user.id, role: user.role },
      { expiresIn: "7d" },
    )
    return reply.send({
      message: "Login realizado com sucesso!",
      token: jwtToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error: any) {
    if (error.message === "Conta desativada") {
      return reply.status(403).send({ error: error.message })
    }
    return reply.status(500).send(error)
  }
}

// verify
export async function verifyController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const authHeader = request.headers.authorization
    if (!authHeader?.startsWith("Bearer ")) {
      return reply
        .status(401)
        .send({ message: "Token de autenticação ausente ou inválido" })
    }

    const token = authHeader.replace("Bearer ", "")
    const decoded = request.server.jwt.verify<{ id: string }>(token)
    const user = await verifyService(decoded.id)

    return reply.status(200).send({
      message: "Token válido",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    return reply.status(401).send({ error: "Não autorizado" })
  }
}