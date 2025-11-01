import sql from "../../config/database.js"

export class NotificationRepositoryImpl {
  async findByUserId(userId, limit = 20) {
    const results = await sql`
      SELECT * FROM notifications
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
    return results
  }

  async create(notification) {
    const result = await sql`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (${notification.user_id}, ${notification.title}, ${notification.message}, ${notification.type || 'info'})
      RETURNING *
    `
    return result[0]
  }

  async markAsRead(notificationId, userId) {
    const result = await sql`
      UPDATE notifications
      SET is_read = true
      WHERE id = ${notificationId} AND user_id = ${userId}
      RETURNING *
    `
    return result[0]
  }

  async markAllAsRead(userId) {
    await sql`
      UPDATE notifications
      SET is_read = true
      WHERE user_id = ${userId} AND is_read = false
    `
    return { success: true }
  }

  async getUnreadCount(userId) {
    const result = await sql`
      SELECT COUNT(*) as count FROM notifications
      WHERE user_id = ${userId} AND is_read = false
    `
    return Number.parseInt(result[0].count)
  }

  async delete(notificationId, userId) {
    await sql`
      DELETE FROM notifications
      WHERE id = ${notificationId} AND user_id = ${userId}
    `
    return { success: true }
  }
}
