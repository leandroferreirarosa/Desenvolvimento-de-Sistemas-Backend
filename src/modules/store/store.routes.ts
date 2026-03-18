import { type FastifyInstance } from "fastify"
import {
  getStoresController,
  getStoreByIdController,
  getOwnerByStoreIdController,
  createStoreController,
  updateStoreController,
  deleteStoreController,
} from "./store.controller.js"

export function storeRoutes(app: FastifyInstance) {
  // GET
  app.get("/", { preHandler: [app.authenticate] }, getStoresController)
  app.get("/:id", { preHandler: [app.authenticate] }, getStoreByIdController)
  app.get(
    "/owner/:storeId",
    { preHandler: [app.authenticate] },
    getOwnerByStoreIdController,
  )

  // POST
  app.post("/create", { preHandler: [app.authenticate] }, createStoreController)

  // UPDATE
  app.put(
    "/update/:id",
    { preHandler: [app.requireRole("STORE_OWNER")] },
    updateStoreController,
  )

  // DELETE
  app.delete(
    "/delete/:id",
    { preHandler: [app.requireRole("STORE_OWNER")] },
    deleteStoreController,
  )
}