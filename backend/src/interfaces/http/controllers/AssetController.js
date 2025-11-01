import { FileUploadService } from "../../../infrastructure/files/FileUploadService.js"

export class AssetController {
  constructor(assetRepository) {
    this.assetRepository = assetRepository
    this.fileUploadService = new FileUploadService()
  }

  async getAll(req, res, next) {
    try {
      const { status, inventory_entry_id } = req.query
      const assets = await this.assetRepository.findAll({ status, inventory_entry_id })
      res.status(200).json(assets)
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params
      const asset = await this.assetRepository.findById(id)
      
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" })
      }
      
      res.status(200).json(asset)
    } catch (error) {
      next(error)
    }
  }

  async getBySerialNumber(req, res, next) {
    try {
      const { serial_number } = req.params
      const asset = await this.assetRepository.findBySerialNumber(serial_number)
      
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" })
      }
      
      res.status(200).json(asset)
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const { inventory_entry_id, serial_number, status } = req.body
      
      if (!inventory_entry_id) {
        return res.status(400).json({ error: "inventory_entry_id is required" })
      }
      
      let imagePath = null
      if (req.file) {
        const saved = this.fileUploadService.saveFile(req.file)
        imagePath = saved.filepath
      }
      
      const asset = await this.assetRepository.create({
        inventory_entry_id: Number.parseInt(inventory_entry_id),
        serial_number,
        status: status || 'available',
        image_path: imagePath
      })
      
      res.status(201).json(asset)
    } catch (error) {
      next(error)
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params
      const { serial_number, status, current_holder } = req.body
      
      let imagePath = null
      if (req.file) {
        const saved = this.fileUploadService.saveFile(req.file)
        imagePath = saved.filepath
      }
      
      const existing = await this.assetRepository.findById(id)
      if (!existing) {
        return res.status(404).json({ error: "Asset not found" })
      }
      
      const updated = await this.assetRepository.update(id, {
        serial_number,
        status,
        current_holder: current_holder ? Number.parseInt(current_holder) : null,
        image_path: imagePath || existing.image_path
      })
      
      res.status(200).json(updated)
    } catch (error) {
      next(error)
    }
  }
}
