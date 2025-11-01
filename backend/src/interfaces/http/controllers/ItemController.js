export class ItemController {
  constructor(itemRepository) {
    this.itemRepository = itemRepository
  }

  async getAll(req, res, next) {
    try {
      const { item_type_id, search } = req.query
      const items = await this.itemRepository.findAll({ item_type_id, search })
      res.status(200).json(items)
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params
      const item = await this.itemRepository.findById(id)
      
      if (!item) {
        return res.status(404).json({ error: "Item not found" })
      }
      
      res.status(200).json(item)
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const { item_type_id, name, model, description } = req.body
      
      if (!item_type_id || !name) {
        return res.status(400).json({ error: "item_type_id and name are required" })
      }
      
      const item = await this.itemRepository.create({
        item_type_id: Number.parseInt(item_type_id),
        name,
        model,
        description
      })
      
      res.status(201).json(item)
    } catch (error) {
      next(error)
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params
      const { item_type_id, name, model, description } = req.body
      
      const updated = await this.itemRepository.update(id, {
        item_type_id: Number.parseInt(item_type_id),
        name,
        model,
        description
      })
      
      if (!updated) {
        return res.status(404).json({ error: "Item not found" })
      }
      
      res.status(200).json(updated)
    } catch (error) {
      next(error)
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params
      await this.itemRepository.delete(id)
      res.status(204).send()
    } catch (error) {
      next(error)
    }
  }
}
