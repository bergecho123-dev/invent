import bcrypt from "bcryptjs"
import { pool } from "./src/config/database.js"

async function seed() {
  try {
    console.log("Seeding database...")

    // Hash passwords
    const adminPassword = await bcrypt.hash("admin123", 10)
    const managerPassword = await bcrypt.hash("manager123", 10)
    const employeePassword = await bcrypt.hash("employee123", 10)

    // Insert users
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
      ["Admin User", "admin@amesob.gov.et", adminPassword, "admin", true],
    )

    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
      ["Store Manager", "manager@amesob.gov.et", managerPassword, "store_manager", true],
    )

    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
      ["Employee User", "employee@amesob.gov.et", employeePassword, "employee", true],
    )

    // Get admin user ID
    const adminResult = await pool.query("SELECT id FROM users WHERE email = $1", ["admin@amesob.gov.et"])
    const adminId = adminResult.rows[0].id

    // Insert sample inventory items
    await pool.query(
      `INSERT INTO inventory_items (name, category, description, quantity_in_storage, quantity_in_use, quantity_total, unit, location, added_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT DO NOTHING`,
      [
        "Office Supplies - Pens",
        "Office Supplies",
        "Box of pens for office use",
        500,
        0,
        500,
        "Box",
        "Warehouse A",
        adminId,
        adminId,
      ],
    )

    await pool.query(
      `INSERT INTO inventory_items (name, category, description, quantity_in_storage, quantity_in_use, quantity_total, unit, location, added_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT DO NOTHING`,
      [
        "Computers - Desktop",
        "Equipment",
        "Desktop computers for staff",
        20,
        5,
        25,
        "Unit",
        "IT Room",
        adminId,
        adminId,
      ],
    )

    await pool.query(
      `INSERT INTO inventory_items (name, category, description, quantity_in_storage, quantity_in_use, quantity_total, unit, location, added_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT DO NOTHING`,
      ["Furniture - Chairs", "Furniture", "Office chairs", 80, 20, 100, "Unit", "Storage", adminId, adminId],
    )

    console.log("Database seeded successfully!")
    console.log("\nDefault credentials:")
    console.log("Admin: admin@amesob.gov.et / admin123")
    console.log("Manager: manager@amesob.gov.et / manager123")
    console.log("Employee: employee@amesob.gov.et / employee123")

    await pool.end()
    process.exit(0)
  } catch (error) {
    console.error("Error seeding database:", error)
    process.exit(1)
  }
}

seed()
