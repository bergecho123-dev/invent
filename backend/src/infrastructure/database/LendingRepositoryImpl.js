import sql from "../../config/database.js"

export class LendingRepositoryImpl {
  async create({ itemId, borrowerId, quantity, lentBy, notes }) {
    const result = await sql`
      INSERT INTO lendings (item_id, borrower_id, quantity, lent_by, notes)
      VALUES (${itemId}, ${borrowerId}, ${quantity}, ${lentBy}, ${notes || null})
      RETURNING *
    `
    return result[0]
  }

  async markReturned(id) {
    const result = await sql`UPDATE lendings SET returned_at = NOW() WHERE id = ${id} RETURNING *`
    return result[0]
  }

  async findAll() {
    return await sql`
      SELECT l.*, u.name as borrower_name, i.name as item_name, i.serial_number
      FROM lendings l
      JOIN users u ON l.borrower_id = u.id
      JOIN inventory_items i ON l.item_id = i.id
      ORDER BY l.lent_at DESC
    `
  }

  async findByBorrower(borrowerId) {
    return await sql`
      SELECT l.*, u.name as borrower_name, i.name as item_name, i.serial_number
      FROM lendings l
      JOIN users u ON l.borrower_id = u.id
      JOIN inventory_items i ON l.item_id = i.id
      WHERE l.borrower_id = ${borrowerId}
      ORDER BY l.lent_at DESC
    `
  }

  async searchEmployees(query) {
    return await sql`
      SELECT id, name, email
      FROM users
      WHERE role = 'employee' AND (name ILIKE ${"%" + query + "%"} OR email ILIKE ${"%" + query + "%"})
      LIMIT 20
    `
  }

  async searchItems(query) {
    return await sql`
      SELECT id, name, serial_number, category, quantity_in_storage, quantity_in_use
      FROM inventory_items
      WHERE name ILIKE ${"%" + query + "%"} OR serial_number ILIKE ${"%" + query + "%"}
      LIMIT 20
    `
  }
}
