import express from "express"
import { ItemController } from "../controllers/ItemController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"

export function createItemRoutes(itemRepository) {
  const router = express.Router()
  const itemController = new ItemController(itemRepository)

  router.use(authMiddleware)

  router.get("/", roleMiddleware(["store_manager", "employee"]), (req, res, next) => itemController.getAll(req, res, next))
  router.get("/:id", roleMiddleware(["store_manager", "employee"]), (req, res, next) => itemController.getById(req, res, next))
  
  router.post("/", roleMiddleware(["store_manager"]), (req, res, next) => 
    itemController.create(req, res, next)
  )
  
  router.put("/:id", roleMiddleware(["store_manager"]), (req, res, next) => 
    itemController.update(req, res, next)
  )
  
  router.delete("/:id", roleMiddleware(["store_manager"]), (req, res, next) => 
    itemController.delete(req, res, next)
  )

  return router
}
