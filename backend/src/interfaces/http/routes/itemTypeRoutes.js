import express from "express"
import { ItemTypeController } from "../controllers/ItemTypeController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"

export function createItemTypeRoutes(itemTypeRepository) {
  const router = express.Router()
  const itemTypeController = new ItemTypeController(itemTypeRepository)

  router.use(authMiddleware)

  router.get("/", roleMiddleware(["store_manager", "employee"]), (req, res, next) => itemTypeController.getAll(req, res, next))
  router.get("/:id", roleMiddleware(["store_manager", "employee"]), (req, res, next) => itemTypeController.getById(req, res, next))
  
  router.post("/", roleMiddleware(["store_manager"]), (req, res, next) => 
    itemTypeController.create(req, res, next)
  )

  return router
}
