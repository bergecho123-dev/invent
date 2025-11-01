import express from "express"
import { AssetController } from "../controllers/AssetController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"
import { upload } from "../middlewares/uploadMiddleware.js"

export function createAssetRoutes(assetRepository) {
  const router = express.Router()
  const assetController = new AssetController(assetRepository)

  router.use(authMiddleware)

  router.get("/", roleMiddleware(["store_manager"]), (req, res, next) => assetController.getAll(req, res, next))
  router.get("/serial/:serial_number", roleMiddleware(["store_manager"]), (req, res, next) => assetController.getBySerialNumber(req, res, next))
  router.get("/:id", roleMiddleware(["store_manager"]), (req, res, next) => assetController.getById(req, res, next))
  
  router.post("/", roleMiddleware(["store_manager"]), upload.single("image"), (req, res, next) => 
    assetController.create(req, res, next)
  )
  
  router.put("/:id", roleMiddleware(["store_manager"]), upload.single("image"), (req, res, next) => 
    assetController.update(req, res, next)
  )

  return router
}
