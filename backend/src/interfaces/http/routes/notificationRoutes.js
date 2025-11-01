import express from "express"
import { NotificationController } from "../controllers/NotificationController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js"

export function createNotificationRoutes(notificationRepository) {
  const router = express.Router()
  const controller = new NotificationController(notificationRepository)

  // All notification routes require authentication
  router.use(authMiddleware)

  // Get all notifications for current user
  router.get("/", (req, res, next) => controller.getNotifications(req, res, next))

  // Get unread count
  router.get("/unread-count", (req, res, next) => controller.getUnreadCount(req, res, next))

  // Mark specific notification as read
  router.put("/:id/read", (req, res, next) => controller.markAsRead(req, res, next))

  // Mark all notifications as read
  router.put("/mark-all-read", (req, res, next) => controller.markAllAsRead(req, res, next))

  // Delete a notification
  router.delete("/:id", (req, res, next) => controller.deleteNotification(req, res, next))

  return router
}
