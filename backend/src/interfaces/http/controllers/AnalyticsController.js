export class AnalyticsController {
  constructor(assetRepository, loanRepository, inventoryEntryRepository) {
    this.assetRepository = assetRepository
    this.loanRepository = loanRepository
    this.inventoryEntryRepository = inventoryEntryRepository
  }

  async getSummary(req, res, next) {
    try {
      const availableCount = await this.assetRepository.getAvailableCount()
      const lentCount = await this.assetRepository.getLentCount()
      const activeLoansCount = await this.loanRepository.getActiveLoansCount()
      
      const summary = {
        total_assets: availableCount + lentCount,
        available_assets: availableCount,
        lent_assets: lentCount,
        active_loans: activeLoansCount
      }
      
      res.status(200).json(summary)
    } catch (error) {
      next(error)
    }
  }

  async getByType(req, res, next) {
    try {
      const entries = await this.inventoryEntryRepository.findAll()
      
      const byType = {}
      for (const entry of entries) {
        const typeName = entry.item_type_name
        if (!byType[typeName]) {
          byType[typeName] = {
            type: typeName,
            total_quantity: 0,
            entries: 0
          }
        }
        byType[typeName].total_quantity += entry.quantity
        byType[typeName].entries += 1
      }
      
      res.status(200).json(Object.values(byType))
    } catch (error) {
      next(error)
    }
  }
}
