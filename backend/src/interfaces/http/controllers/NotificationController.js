export class NotificationController {
  constructor(notificationRepository) {
    this.notificationRepository = notificationRepository
  }

  async getNotifications(req, res, next) {
    try {
      const userId = req.user.id
      const limit = Number.parseInt(req.query.limit) || 20
      const notifications = await this.notificationRepository.findByUserId(userId, limit)
      res.json(notifications)
    } catch (error) {
      next(error)
    }
  }

  async getUnreadCount(req, res, next) {
    try {
      const userId = req.user.id
      const count = await this.notificationRepository.getUnreadCount(userId)
      res.json({ count })
    } catch (error) {
      next(error)
    }
  }

  async markAsRead(req, res, next) {
    try {
      const userId = req.user.id
      const notificationId = req.params.id
      const notification = await this.notificationRepository.markAsRead(notificationId, userId)
      res.json(notification)
    } catch (error) {
      next(error)
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      const userId = req.user.id
      await this.notificationRepository.markAllAsRead(userId)
      res.json({ success: true })
    } catch (error) {
      next(error)
    }
  }

  async deleteNotification(req, res, next) {
    try {
      const userId = req.user.id
      const notificationId = req.params.id
      await this.notificationRepository.delete(notificationId, userId)
      res.json({ success: true })
    } catch (error) {
      next(error)
    }
  }
}
