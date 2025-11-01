import { FileUploadService } from "../../../infrastructure/files/FileUploadService.js"

export class ProfileController {
  constructor(userRepository) {
    this.userRepository = userRepository
    this.fileUploadService = new FileUploadService()
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user.id
      const user = await this.userRepository.findById(userId)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      // Remove sensitive data
      const { passwordHash, ...profile } = user
      res.json(profile)
    } catch (error) {
      next(error)
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.user.id
      const { name, email, profile_image } = req.body

      const user = await this.userRepository.findById(userId)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      // Update user data
      if (name) user.name = name
      if (email) user.email = email
      if (profile_image !== undefined) user.profileImage = profile_image

      const updatedUser = await this.userRepository.update(userId, user)

      // Remove sensitive data
      const { passwordHash, ...profile } = updatedUser
      res.json(profile)
    } catch (error) {
      next(error)
    }
  }

  async uploadProfilePicture(req, res, next) {
    try {
      const userId = req.user.id

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" })
      }

      const user = await this.userRepository.findById(userId)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      // Save the file using FileUploadService
      const savedFile = this.fileUploadService.saveFile(req.file)

      const updatedUserData = {
        ...user,
        profileImage: savedFile.filename,
      }

      const updatedUser = await this.userRepository.update(userId, updatedUserData)

      // Remove sensitive data
      const { passwordHash, ...profile } = updatedUser
      res.json(profile)
    } catch (error) {
      next(error)
    }
  }

  async updatePassword(req, res, next) {
    try {
      const userId = req.user.id
      const { currentPassword, newPassword } = req.body

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Current password and new password are required" })
      }

      const user = await this.userRepository.findById(userId)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      // Verify current password
      const bcrypt = await import("bcryptjs")
      const isValid = await bcrypt.compare(currentPassword, user.passwordHash)
      if (!isValid) {
        return res.status(401).json({ error: "Current password is incorrect" })
      }

      // Hash new password
      const newHash = await bcrypt.hash(newPassword, 10)
      user.passwordHash = newHash

      await this.userRepository.update(userId, user)
      res.json({ success: true, message: "Password updated successfully" })
    } catch (error) {
      next(error)
    }
  }
}
