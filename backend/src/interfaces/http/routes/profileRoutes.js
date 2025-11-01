import express from "express"
import { ProfileController } from "../controllers/ProfileController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"
import { upload } from "../middlewares/uploadMiddleware.js"

export function createProfileRoutes(userRepository) {
  const router = express.Router()
  const controller = new ProfileController(userRepository)

  // All profile routes require authentication
  router.use(authMiddleware)

  // Get current user's profile
  router.get("/", (req, res, next) => controller.getProfile(req, res, next))

  // Update current user's profile
  router.put("/", (req, res, next) => controller.updateProfile(req, res, next))

  // Upload profile picture
  router.post("/picture", upload.single("profilePicture"), (req, res, next) => controller.uploadProfilePicture(req, res, next))

  // Update password
  router.put("/password", (req, res, next) => controller.updatePassword(req, res, next))

  return router
}
