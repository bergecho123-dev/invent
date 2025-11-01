import sql from "../../config/database.js"

export class ItemTypeRepositoryImpl {
  async findAll() {
    return await sql`SELECT * FROM item_types ORDER BY name`
  }

  async findById(id) {
    const rows = await sql`SELECT * FROM item_types WHERE id = ${id}`
    return rows[0] || null
  }

  async create(name, description) {
    const rows = await sql`
      INSERT INTO item_types (name, description)
      VALUES (${name}, ${description})
      RETURNING *
    `
    return rows[0]
  }

  async update(id, data) {
    const { name, description } = data
    const rows = await sql`
      UPDATE item_types
      SET name = ${name}, description = ${description}
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] || null
  }

  async delete(id) {
    await sql`DELETE FROM item_types WHERE id = ${id}`
  }
}
