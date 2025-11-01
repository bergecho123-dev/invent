export class LoanController {
  constructor(loanRepository, assetRepository) {
    this.loanRepository = loanRepository
    this.assetRepository = assetRepository
  }

  async getAll(req, res, next) {
    try {
      const { borrower_id, status } = req.query
      const loans = await this.loanRepository.findAll({ borrower_id, status })
      res.status(200).json(loans)
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params
      const loan = await this.loanRepository.findById(id)
      
      if (!loan) {
        return res.status(404).json({ error: "Loan not found" })
      }
      
      res.status(200).json(loan)
    } catch (error) {
      next(error)
    }
  }

  async getByEmployee(req, res, next) {
    try {
      const { id } = req.params
      const loans = await this.loanRepository.findByBorrower(id)
      res.status(200).json(loans)
    } catch (error) {
      next(error)
    }
  }

  async getMyLoans(req, res, next) {
    try {
      const loans = await this.loanRepository.findByBorrower(req.user.id)
      res.status(200).json(loans)
    } catch (error) {
      next(error)
    }
  }

  async issue(req, res, next) {
    try {
      const { asset_id, inventory_entry_id, quantity, borrower_id, notes } = req.body
      
      if (!borrower_id) {
        return res.status(400).json({ error: "borrower_id is required" })
      }
      
      if (!asset_id && !inventory_entry_id) {
        return res.status(400).json({ error: "Either asset_id or inventory_entry_id is required" })
      }
      
      if (asset_id) {
        const asset = await this.assetRepository.findById(asset_id)
        if (!asset) {
          return res.status(404).json({ error: "Asset not found" })
        }
        if (asset.status !== 'available') {
          return res.status(400).json({ error: "Asset is not available" })
        }
        
        await this.assetRepository.updateStatus(asset_id, 'lent', borrower_id)
      }
      
      const loan = await this.loanRepository.create({
        asset_id: asset_id ? Number.parseInt(asset_id) : null,
        inventory_entry_id: inventory_entry_id ? Number.parseInt(inventory_entry_id) : null,
        quantity: quantity ? Number.parseInt(quantity) : 1,
        borrower_id: Number.parseInt(borrower_id),
        issued_by: req.user.id,
        notes
      })
      
      res.status(201).json(loan)
    } catch (error) {
      next(error)
    }
  }

  async return(req, res, next) {
    try {
      const { id } = req.params
      
      const loan = await this.loanRepository.findById(id)
      if (!loan) {
        return res.status(404).json({ error: "Loan not found" })
      }
      
      if (loan.status === 'returned') {
        return res.status(400).json({ error: "Loan already returned" })
      }
      
      if (loan.asset_id) {
        await this.assetRepository.updateStatus(loan.asset_id, 'available', null)
      }
      
      const returned = await this.loanRepository.returnLoan(id)
      res.status(200).json(returned)
    } catch (error) {
      next(error)
    }
  }
}
