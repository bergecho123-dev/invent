export class ItemTypeController {
  constructor(itemTypeRepository) {
    this.itemTypeRepository = itemTypeRepository
  }

  async getAll(req, res, next) {
    try {
      const itemTypes = await this.itemTypeRepository.findAll()
      res.status(200).json(itemTypes)
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params
      const itemType = await this.itemTypeRepository.findById(id)
      
      if (!itemType) {
        return res.status(404).json({ error: "Item type not found" })
      }
      
      res.status(200).json(itemType)
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const { name, description } = req.body
      
      if (!name) {
        return res.status(400).json({ error: "name is required" })
      }
      
      const itemType = await this.itemTypeRepository.create(name, description)
      res.status(201).json(itemType)
    } catch (error) {
      next(error)
    }
  }
}
