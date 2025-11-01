import sql from "../../config/database.js"

export class AssetRepositoryImpl {
  async findAll(filters = {}) {
    const { status, inventory_entry_id } = filters
    let query = `
      SELECT a.*, ie.item_id, i.name as item_name, i.model,
             u.name as current_holder_name
      FROM assets a
      JOIN inventory_entries ie ON a.inventory_entry_id = ie.id
      JOIN items i ON ie.item_id = i.id
      LEFT JOIN users u ON a.current_holder = u.id
      WHERE 1=1
    `
    const params = []

    if (status) {
      query += ` AND a.status = $${params.length + 1}`
      params.push(status)
    }

    if (inventory_entry_id) {
      query += ` AND a.inventory_entry_id = $${params.length + 1}`
      params.push(inventory_entry_id)
    }

    query += ` ORDER BY a.created_at DESC`

    return await sql(query, params)
  }

  async findById(id) {
    const rows = await sql`
      SELECT a.*, ie.item_id, i.name as item_name, i.model,
             u.name as current_holder_name
      FROM assets a
      JOIN inventory_entries ie ON a.inventory_entry_id = ie.id
      JOIN items i ON ie.item_id = i.id
      LEFT JOIN users u ON a.current_holder = u.id
      WHERE a.id = ${id}
    `
    return rows[0] || null
  }

  async findBySerialNumber(serial_number) {
    const rows = await sql`
      SELECT a.*, ie.item_id, i.name as item_name, i.model,
             u.name as current_holder_name
      FROM assets a
      JOIN inventory_entries ie ON a.inventory_entry_id = ie.id
      JOIN items i ON ie.item_id = i.id
      LEFT JOIN users u ON a.current_holder = u.id
      WHERE a.serial_number = ${serial_number}
    `
    return rows[0] || null
  }

  async create(data) {
    const { inventory_entry_id, serial_number, status, image_path } = data
    const rows = await sql`
      INSERT INTO assets (inventory_entry_id, serial_number, status, image_path)
      VALUES (${inventory_entry_id}, ${serial_number || null}, ${status || 'available'}, ${image_path || null})
      RETURNING *
    `
    return rows[0]
  }

  async update(id, data) {
    const { serial_number, status, current_holder, image_path } = data
    const rows = await sql`
      UPDATE assets
      SET serial_number = ${serial_number || null}, 
          status = ${status}, 
          current_holder = ${current_holder || null},
          image_path = ${image_path || null}
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] || null
  }

  async updateStatus(id, status, current_holder = null) {
    const rows = await sql`
      UPDATE assets
      SET status = ${status}, current_holder = ${current_holder || null}
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] || null
  }

  async getAvailableCount() {
    const rows = await sql`
      SELECT COUNT(*) as count
      FROM assets
      WHERE status = 'available'
    `
    return Number.parseInt(rows[0].count)
  }

  async getLentCount() {
    const rows = await sql`
      SELECT COUNT(*) as count
      FROM assets
      WHERE status = 'lent'
    `
    return Number.parseInt(rows[0].count)
  }
}
