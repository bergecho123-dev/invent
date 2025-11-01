import sql from "../../config/database.js"

export class LoanRepositoryImpl {
  async findAll(filters = {}) {
    const { borrower_id, status } = filters
    let query = `
      SELECT l.*, 
             a.serial_number, a.image_path,
             i.name as item_name, i.model,
             it.name as item_type_name,
             borrower.name as borrower_name, borrower.email as borrower_email,
             issuer.name as issuer_name
      FROM loans l
      LEFT JOIN assets a ON l.asset_id = a.id
      LEFT JOIN inventory_entries ie ON COALESCE(l.inventory_entry_id, a.inventory_entry_id) = ie.id
      LEFT JOIN items i ON ie.item_id = i.id
      LEFT JOIN item_types it ON i.item_type_id = it.id
      JOIN users borrower ON l.borrower_id = borrower.id
      JOIN users issuer ON l.issued_by = issuer.id
      WHERE 1=1
    `
    const params = []

    if (borrower_id) {
      query += ` AND l.borrower_id = $${params.length + 1}`
      params.push(borrower_id)
    }

    if (status) {
      query += ` AND l.status = $${params.length + 1}`
      params.push(status)
    }

    query += ` ORDER BY l.issued_at DESC`

    return await sql(query, params)
  }

  async findById(id) {
    const rows = await sql`
      SELECT l.*, 
             a.serial_number, a.image_path,
             i.name as item_name, i.model,
             it.name as item_type_name,
             borrower.name as borrower_name, borrower.email as borrower_email,
             issuer.name as issuer_name
      FROM loans l
      LEFT JOIN assets a ON l.asset_id = a.id
      LEFT JOIN inventory_entries ie ON COALESCE(l.inventory_entry_id, a.inventory_entry_id) = ie.id
      LEFT JOIN items i ON ie.item_id = i.id
      LEFT JOIN item_types it ON i.item_type_id = it.id
      JOIN users borrower ON l.borrower_id = borrower.id
      JOIN users issuer ON l.issued_by = issuer.id
      WHERE l.id = ${id}
    `
    return rows[0] || null
  }

  async findByBorrower(borrower_id) {
    return this.findAll({ borrower_id })
  }

  async findActiveByBorrower(borrower_id) {
    return this.findAll({ borrower_id, status: 'active' })
  }

  async create(data) {
    const { asset_id, inventory_entry_id, quantity, borrower_id, issued_by, notes } = data
    const rows = await sql`
      INSERT INTO loans (asset_id, inventory_entry_id, quantity, borrower_id, issued_by, notes, status)
      VALUES (${asset_id || null}, ${inventory_entry_id || null}, ${quantity || 1}, ${borrower_id}, ${issued_by}, ${notes || null}, 'active')
      RETURNING *
    `
    return rows[0]
  }

  async returnLoan(id, returned_at = new Date()) {
    const rows = await sql`
      UPDATE loans
      SET returned_at = ${returned_at.toISOString()}, status = 'returned'
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] || null
  }

  async getActiveLoansCount() {
    const rows = await sql`
      SELECT COUNT(*) as count
      FROM loans
      WHERE status = 'active'
    `
    return Number.parseInt(rows[0].count)
  }
}
