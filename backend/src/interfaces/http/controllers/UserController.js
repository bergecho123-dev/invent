export class UserController {
  constructor(userRepository) {
    this.userRepository = userRepository
  }

  async getAll(req, res, next) {
    try {
      const users = await this.userRepository.findAll()
      res.status(200).json(users)
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const { name, email, password, role } = req.body
      if (!name || !email || !password || !role) {
        return res.status(400).json({ error: "Missing required fields" })
      }
      const registerUC = new (
        await import("../../../application/use-cases/RegisterUserUseCase.js")
      ).RegisterUserUseCase(this.userRepository)
      let profileImage = null
      if (req.file) {
        const { FileUploadService } = await import("../../../infrastructure/files/FileUploadService.js")
        const fileService = new FileUploadService()
        const saved = fileService.saveFile(req.file)
        profileImage = saved.filepath
      }
      const user = await registerUC.execute(name, email, password, role, profileImage)
      res.status(201).json(user)
    } catch (error) {
      next(error)
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params
      const { name, email, password, role } = req.body

      if (!name || !email || !role) {
        return res.status(400).json({ error: "Missing required fields" })
      }

      const user = await this.userRepository.findById(id)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      let profileImage = user.profile_image
      if (req.file) {
        const { FileUploadService } = await import("../../../infrastructure/files/FileUploadService.js")
        const fileService = new FileUploadService()
        const saved = fileService.saveFile(req.file)
        profileImage = saved.filepath
      }

      const updateData = {
        name,
        email,
        role,
        profile_image: profileImage,
      }

      if (password) {
        const bcrypt = await import("bcrypt")
        updateData.password_hash = await bcrypt.default.hash(password, 10)
      }

      const updatedUser = await this.userRepository.update(id, updateData)
      res.status(200).json(updatedUser)
    } catch (error) {
      next(error)
    }
  }

  async deactivate(req, res, next) {
    try {
      const { id } = req.params
      const user = await this.userRepository.findById(id)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      const updatedUser = await this.userRepository.update(id, { is_active: false })
      res.status(200).json(updatedUser)
    } catch (error) {
      next(error)
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params
      const user = await this.userRepository.findById(id)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      await this.userRepository.delete(id)
      res.status(200).json({ message: "User deleted successfully" })
    } catch (error) {
      next(error)
    }
  }
}
