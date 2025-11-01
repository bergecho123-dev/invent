import { FileUploadService } from "../../../infrastructure/files/FileUploadService.js"

export class InventoryEntryController {
  constructor(inventoryEntryRepository) {
    this.inventoryEntryRepository = inventoryEntryRepository
    this.fileUploadService = new FileUploadService()
  }

  async getAll(req, res, next) {
    try {
      const { item_id } = req.query
      const entries = await this.inventoryEntryRepository.findAll({ item_id })
      res.status(200).json(entries)
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params
      const entry = await this.inventoryEntryRepository.findById(id)
      
      if (!entry) {
        return res.status(404).json({ error: "Inventory entry not found" })
      }
      
      res.status(200).json(entry)
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const { item_id, vendor, receipt_number, purchase_date, unit_cost, quantity } = req.body
      
      if (!item_id || !quantity) {
        return res.status(400).json({ error: "item_id and quantity are required" })
      }
      
      let receiptFilePath = null
      if (req.file) {
        const saved = this.fileUploadService.saveFile(req.file)
        receiptFilePath = saved.filepath
      }
      
      const entry = await this.inventoryEntryRepository.create({
        item_id: Number.parseInt(item_id),
        vendor,
        receipt_number,
        receipt_file_path: receiptFilePath,
        purchase_date,
        unit_cost: unit_cost ? Number.parseFloat(unit_cost) : null,
        quantity: Number.parseInt(quantity),
        created_by: req.user.id
      })
      
      res.status(201).json(entry)
    } catch (error) {
      next(error)
    }
  }
}
