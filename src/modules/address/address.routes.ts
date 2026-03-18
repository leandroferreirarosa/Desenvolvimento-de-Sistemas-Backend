import type { FastifyInstance } from "fastify"
import {
  getAddressesController,
  getAddressByIdController,
  createAddressController,
  updateAddressController,
  deleteAddressController,
  setDefaultAddressController,
} from "./address.controller.js"

export function addressRoutes(app: FastifyInstance) {
  app.get("/", { preHandler: [app.authenticate] }, getAddressesController)
  app.get("/:id", { preHandler: [app.authenticate] }, getAddressByIdController)
  app.post("/", { preHandler: [app.authenticate] }, createAddressController)
  app.put("/:id", { preHandler: [app.authenticate] }, updateAddressController)
  app.delete(
    "/:id",
    { preHandler: [app.authenticate] },
    deleteAddressController,
  )
  app.patch(
    "/:id/default",
    { preHandler: [app.authenticate] },
    setDefaultAddressController,
  )
}