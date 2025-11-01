import sql from "../../config/database.js"
import { User } from "../../domain/entities/User.js"
import { UserRepository } from "../../domain/repositories/UserRepository.js"

export class UserRepositoryImpl extends UserRepository {
  async findById(id) {
    const result = await sql`SELECT * FROM users WHERE id = ${id}`
    return result.length > 0 ? this._mapToUser(result[0]) : null
  }

  async findByEmail(email) {
    const result = await sql`SELECT * FROM users WHERE email = ${email}`
    return result.length > 0 ? this._mapToUser(result[0]) : null
  }

  async create(user) {
    const result = await sql`
      INSERT INTO users (name, email, password_hash, role, is_active, profile_image)
      VALUES (${user.name}, ${user.email}, ${user.passwordHash}, ${user.role}, ${user.isActive}, ${user.profileImage || null})
      RETURNING *
    `
    return this._mapToUser(result[0])
  }

  async update(id, user) {
    const current = await this.findById(id)
    if (!current) {
      throw new Error("User not found")
    }

    // Merge current user data with updates, preferring provided values
    const passwordHash = user.passwordHash || user.password_hash || current.password_hash
    const isActive =
      user.isActive !== undefined ? user.isActive : user.is_active !== undefined ? user.is_active : current.is_active
    const profileImage = user.profileImage || user.profile_image || current.profile_image
    const name = user.name || current.name
    const email = user.email || current.email
    const role = user.role || current.role

    const result = await sql`
      UPDATE users 
      SET 
        name = ${name}, 
        email = ${email}, 
        password_hash = ${passwordHash},
        role = ${role}, 
        is_active = ${isActive}, 
        profile_image = ${profileImage || null}, 
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `
    return result.length > 0 ? this._mapToUser(result[0]) : null
  }

  async delete(id) {
    await sql`DELETE FROM users WHERE id = ${id}`
  }

  async findAll() {
    const result = await sql`SELECT * FROM users ORDER BY created_at DESC`
    return result.map((row) => this._mapToUser(row))
  }

  _mapToUser(row) {
    const user = new User(
      row.id,
      row.name,
      row.email,
      row.password_hash,
      row.role,
      row.is_active, // Now properly returning is_active field
      row.created_at,
      row.updated_at,
    )
    // Normalize profile image path - strip /uploads/ prefix if present
    let profileImage = row.profile_image || null
    if (profileImage && profileImage.startsWith("/uploads/")) {
      profileImage = profileImage.replace(/^\/uploads\//, "")
    }
    user.profileImage = profileImage

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_active: user.isActive,
      profile_image: user.profileImage,
      created_at: user.createdAt,
      updated_at: user.updatedAt,
    }
  }
}
