import sql from "../../config/database.js"

export class ItemRepositoryImpl {
  async findAll(filters = {}) {
    const { item_type_id, search } = filters
    let query = `
      SELECT i.*, it.name as item_type_name
      FROM items i
      JOIN item_types it ON i.item_type_id = it.id
      WHERE 1=1
    `
    const params = []

    if (item_type_id) {
      query += ` AND i.item_type_id = $${params.length + 1}`
      params.push(item_type_id)
    }

    if (search) {
      query += ` AND (i.name ILIKE $${params.length + 1} OR i.model ILIKE $${params.length + 1})`
      params.push(`%${search}%`)
    }

    query += ` ORDER BY i.name`

    return await sql(query, params)
  }

  async findById(id) {
    const rows = await sql`
      SELECT i.*, it.name as item_type_name
      FROM items i
      JOIN item_types it ON i.item_type_id = it.id
      WHERE i.id = ${id}
    `
    return rows[0] || null
  }

  async create(data) {
    const { item_type_id, name, model, description } = data
    const rows = await sql`
      INSERT INTO items (item_type_id, name, model, description)
      VALUES (${item_type_id}, ${name}, ${model || null}, ${description || null})
      RETURNING *
    `
    return rows[0]
  }

  async update(id, data) {
    const { item_type_id, name, model, description } = data
    const rows = await sql`
      UPDATE items
      SET item_type_id = ${item_type_id}, name = ${name}, model = ${model || null}, description = ${description || null}
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] || null
  }

  async delete(id) {
    await sql`DELETE FROM items WHERE id = ${id}`
  }
}
