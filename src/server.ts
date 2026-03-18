import Fastify, {
  type FastifyReply,
  type FastifyInstance,
  type FastifyRequest,
} from "fastify"
import dotenv from "dotenv"
import fastifyCors from "@fastify/cors"

import { authRoutes } from "./modules/auth/auth.routes.js"
import { userRoutes } from "./modules/user/user.routes.js"
import { storeRoutes } from "./modules/store/store.routes.js"
import { addressRoutes } from "./modules/address/address.routes.js"

import fjwt from "@fastify/jwt"

dotenv.config()

declare module "fastify" {
  export interface FastifyInstance {
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>
    requireRole: (
      ...roles: string[]
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }
}

const app: FastifyInstance = Fastify({ logger: true })

app.register(fastifyCors, {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
})

app.register(fjwt, { secret: process.env.JWT_SECRET! })

app.decorate(
  "authenticate",
  async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      await request.jwtVerify()
    } catch (err) {
      reply.status(401).send({ error: "Não autorizado." })
    }
  },
)

app.decorate("requireRole", function (...roles: string[]) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      await request.jwtVerify()
      const user = request.user as { id: string; role: string }

      if (!roles.includes(user.role)) {
        reply
          .status(403)
          .send({ error: "Sem permissão para executar esta ação" })
        return
      }
    } catch (err) {
      reply.status(401).send({ error: "Não autorizado" })
    }
  }
})

app.register(authRoutes, { prefix: "/api/auth" })
app.register(userRoutes, { prefix: "/api//profile" })
app.register(storeRoutes, { prefix: "/api//store" })
app.register(addressRoutes, { prefix: "/api/address" })

app.get("/health", async (_, reply: FastifyReply) => {
  return reply.status(200).send({ message: "OK!" })
})

try {
  const port = Number(process.env.PORT) || 5000
  app.listen({ port }, () =>
    console.log(`Server is running on port http://localhost:${port}`),
  )
} catch (err) {
  app.log.error(err)
  process.exit(1)
}