import sql from "../../config/database.js"

export class InventoryEntryRepositoryImpl {
  async findAll(filters = {}) {
    const { item_id } = filters
    let query = `
      SELECT ie.*, i.name as item_name, i.model, it.name as item_type_name,
             u.name as created_by_name
      FROM inventory_entries ie
      JOIN items i ON ie.item_id = i.id
      JOIN item_types it ON i.item_type_id = it.id
      JOIN users u ON ie.created_by = u.id
      WHERE 1=1
    `
    const params = []

    if (item_id) {
      query += ` AND ie.item_id = $${params.length + 1}`
      params.push(item_id)
    }

    query += ` ORDER BY ie.created_at DESC`

    return await sql(query, params)
  }

  async findById(id) {
    const rows = await sql`
      SELECT ie.*, i.name as item_name, i.model, it.name as item_type_name,
             u.name as created_by_name
      FROM inventory_entries ie
      JOIN items i ON ie.item_id = i.id
      JOIN item_types it ON i.item_type_id = it.id
      JOIN users u ON ie.created_by = u.id
      WHERE ie.id = ${id}
    `
    return rows[0] || null
  }

  async create(data) {
    const { item_id, vendor, receipt_number, receipt_file_path, purchase_date, unit_cost, quantity, created_by } = data
    const rows = await sql`
      INSERT INTO inventory_entries 
        (item_id, vendor, receipt_number, receipt_file_path, purchase_date, unit_cost, quantity, created_by)
      VALUES 
        (${item_id}, ${vendor || null}, ${receipt_number || null}, ${receipt_file_path || null}, 
         ${purchase_date || null}, ${unit_cost || null}, ${quantity}, ${created_by})
      RETURNING *
    `
    return rows[0]
  }

  async getTotalQuantityByItem(item_id) {
    const rows = await sql`
      SELECT COALESCE(SUM(quantity), 0) as total_quantity
      FROM inventory_entries
      WHERE item_id = ${item_id}
    `
    return rows[0]?.total_quantity || 0
  }
}
