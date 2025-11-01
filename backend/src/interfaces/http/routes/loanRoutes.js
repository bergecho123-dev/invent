import express from "express"
import { LoanController } from "../controllers/LoanController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"

export function createLoanRoutes(loanRepository, assetRepository) {
  const router = express.Router()
  const loanController = new LoanController(loanRepository, assetRepository)

  router.use(authMiddleware)

  router.get("/", roleMiddleware(["store_manager"]), (req, res, next) => 
    loanController.getAll(req, res, next)
  )
  
  router.get("/my-loans", roleMiddleware(["employee"]), (req, res, next) => 
    loanController.getMyLoans(req, res, next)
  )
  
  router.get("/employee/:id", roleMiddleware(["store_manager"]), (req, res, next) => 
    loanController.getByEmployee(req, res, next)
  )
  
  router.get("/:id", roleMiddleware(["store_manager"]), (req, res, next) => 
    loanController.getById(req, res, next)
  )
  
  router.post("/issue", roleMiddleware(["store_manager"]), (req, res, next) => 
    loanController.issue(req, res, next)
  )
  
  router.post("/:id/return", roleMiddleware(["store_manager"]), (req, res, next) => 
    loanController.return(req, res, next)
  )

  return router
}
