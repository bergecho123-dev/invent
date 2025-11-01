export class LendingController {
  constructor(lendingRepository) {
    this.lendingRepository = lendingRepository
  }

  async lend(req, res, next) {
    try {
      const { itemId, borrowerId, quantity = 1, notes } = req.body
      if (!itemId || !borrowerId) {
        return res.status(400).json({ error: "Missing itemId or borrowerId" })
      }
      const record = await this.lendingRepository.create({
        itemId: Number.parseInt(itemId),
        borrowerId: Number.parseInt(borrowerId),
        quantity: Number.parseInt(quantity),
        lentBy: req.user.id,
        notes: notes || null,
      })
      res.status(201).json(record)
    } catch (error) {
      next(error)
    }
  }

  async return(req, res, next) {
    try {
      const { id } = req.params
      const record = await this.lendingRepository.markReturned(Number.parseInt(id))
      if (!record) return res.status(404).json({ error: "Record not found" })
      res.status(200).json(record)
    } catch (error) {
      next(error)
    }
  }

  async list(req, res, next) {
    try {
      const records = await this.lendingRepository.findAll()
      res.status(200).json(records)
    } catch (error) {
      next(error)
    }
  }

  async my(req, res, next) {
    try {
      const records = await this.lendingRepository.findByBorrower(req.user.id)
      res.status(200).json(records)
    } catch (error) {
      next(error)
    }
  }

  async searchEmployees(req, res, next) {
    try {
      const { query } = req.query
      if (!query) {
        return res.status(400).json({ error: "Search query required" })
      }
      const employees = await this.lendingRepository.searchEmployees(query)
      res.status(200).json(employees)
    } catch (error) {
      next(error)
    }
  }

  async searchItems(req, res, next) {
    try {
      const { query } = req.query
      if (!query) {
        return res.status(400).json({ error: "Search query required" })
      }
      const items = await this.lendingRepository.searchItems(query)
      res.status(200).json(items)
    } catch (error) {
      next(error)
    }
  }
}
