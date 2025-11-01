import express from "express"
import { AnalyticsController } from "../controllers/AnalyticsController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"

export function createAnalyticsRoutes(assetRepository, loanRepository, inventoryEntryRepository) {
  const router = express.Router()
  const analyticsController = new AnalyticsController(assetRepository, loanRepository, inventoryEntryRepository)

  router.use(authMiddleware)
  router.use(roleMiddleware(["admin", "store_manager"]))

  router.get("/summary", (req, res, next) => analyticsController.getSummary(req, res, next))
  router.get("/by-type", (req, res, next) => analyticsController.getByType(req, res, next))

  return router
}
