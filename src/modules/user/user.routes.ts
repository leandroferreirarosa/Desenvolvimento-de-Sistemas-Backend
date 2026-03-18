import { type FastifyInstance } from "fastify"
import {
  getUsersController,
  getUserByIdController,
  getuserByFirebaseIdController,
  deactivateUserController,
  activateUserController,
  updateUserController,
  changeUserRoleController,
  deleteUserByIdController,
} from "./user.controller.js"

export function userRoutes(app: FastifyInstance) {
  // GET
  app.get("/users", { preHandler: [app.authenticate] }, getUsersController)
  app.get(
    "/user/:id",
    { preHandler: [app.authenticate] },
    getUserByIdController,
  )
  app.get(
    "/user/firebase/:firebaseId",
    { preHandler: [app.authenticate] },
    getuserByFirebaseIdController,
  )
  app.get(
    "/user/role/:id",
    { preHandler: [app.authenticate] },
    changeUserRoleController,
  )

  // POST
  app.post(
    "/user/deactivate/:id",
    { preHandler: [app.authenticate] },
    deactivateUserController,
  )
  app.post(
    "/user/activate/:id",
    { preHandler: [app.authenticate] },
    activateUserController,
  )

  // PUT
  app.put(
    "/user/update/:id",
    { preHandler: [app.authenticate] },
    updateUserController,
  )

  // DELETE
  app.delete(
    "/user/delete/:id",
    { preHandler: [app.authenticate] },
    deleteUserByIdController,
  )
}