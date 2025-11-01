import express from "express"
import { InventoryEntryController } from "../controllers/InventoryEntryController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"
import { upload } from "../middlewares/uploadMiddleware.js"

export function createInventoryEntryRoutes(inventoryEntryRepository) {
  const router = express.Router()
  const inventoryEntryController = new InventoryEntryController(inventoryEntryRepository)

  router.use(authMiddleware)

  router.get("/", roleMiddleware(["store_manager"]), (req, res, next) => inventoryEntryController.getAll(req, res, next))
  router.get("/:id", roleMiddleware(["store_manager"]), (req, res, next) => inventoryEntryController.getById(req, res, next))
  
  router.post("/", roleMiddleware(["store_manager"]), upload.single("receipt"), (req, res, next) => 
    inventoryEntryController.create(req, res, next)
  )

  return router
}
