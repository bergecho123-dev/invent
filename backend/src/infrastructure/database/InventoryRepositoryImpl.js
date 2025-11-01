import sql from "../../config/database.js"
import { InventoryItem } from "../../domain/entities/InventoryItem.js"
import { InventoryRepository } from "../../domain/repositories/InventoryRepository.js"

export class InventoryRepositoryImpl extends InventoryRepository {
  async findById(id) {
    const result = await sql`SELECT * FROM inventory_items WHERE id = ${id}`
    return result.length > 0 ? this._mapToItem(result[0]) : null
  }

  async create(item) {
    const result = await sql`
      INSERT INTO inventory_items (
        name, category, description, quantity_in_storage, quantity_in_use, quantity_total,
        unit, location, source, serial_number, receipt_path, image_path, added_by, updated_by
      )
      VALUES (
        ${item.name}, ${item.category}, ${item.description || null},
        ${item.quantityInStorage || 0}, ${item.quantityInUse || 0}, ${item.quantityTotal || 0},
        ${item.unit}, ${item.location}, ${item.source || null}, ${item.serialNumber || null},
        ${item.receiptPath || null}, ${item.imagePath || null}, ${item.addedBy}, ${item.updatedBy}
      )
      RETURNING *
    `
    return this._mapToItem(result[0])
  }

  async update(id, item) {
    const result = await sql`
      UPDATE inventory_items 
      SET 
        name = COALESCE(${item.name}, name), 
        category = COALESCE(${item.category}, category),
        description = ${item.description || null},
        quantity_in_storage = COALESCE(${item.quantityInStorage}, quantity_in_storage),
        quantity_in_use = COALESCE(${item.quantityInUse}, quantity_in_use),
        quantity_total = COALESCE(${item.quantityTotal}, quantity_total),
        unit = COALESCE(${item.unit}, unit), 
        location = COALESCE(${item.location}, location),
        source = ${item.source || null},
        serial_number = ${item.serialNumber || null},
        receipt_path = ${item.receiptPath || null},
        image_path = COALESCE(${item.imagePath}, image_path),
        updated_by = ${item.updatedBy}, 
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `
    return result.length > 0 ? this._mapToItem(result[0]) : null
  }

  async delete(id) {
    await sql`DELETE FROM inventory_items WHERE id = ${id}`
  }

  async findAll(filters = {}) {
    let query = `SELECT * FROM inventory_items WHERE 1=1`
    const params = []

    if (filters.category) {
      query += ` AND category = $${params.length + 1}`
      params.push(filters.category)
    }
    if (filters.search) {
      query += ` AND (name ILIKE $${params.length + 1} OR serial_number ILIKE $${params.length + 1})`
      params.push(`%${filters.search}%`)
      params.push(`%${filters.search}%`)
    }

    query += ` ORDER BY created_at DESC`
    const result = await sql(query, params)
    return result.map((row) => this._mapToItem(row))
  }

  async findByCategory(category) {
    const result = await sql`SELECT * FROM inventory_items WHERE category = ${category} ORDER BY created_at DESC`
    return result.map((row) => this._mapToItem(row))
  }

  async findLowStockItems(threshold = 10) {
    const result = await sql`SELECT * FROM inventory_items WHERE quantity_in_storage <= ${threshold}`
    return result.map((row) => this._mapToItem(row))
  }

  _mapToItem(row) {
    return new InventoryItem(
      row.id,
      row.name,
      row.category,
      row.quantity_in_storage,
      row.quantity_in_use,
      row.quantity_total,
      row.unit,
      row.location,
      row.added_by,
      row.updated_by,
      row.image_path,
      row.created_at,
      row.updated_at,
      row.description,
      row.source,
      row.serial_number,
      row.receipt_path,
      row.image_path,
    )
  }
}
