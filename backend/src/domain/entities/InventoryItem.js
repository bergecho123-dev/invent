// InventoryItem Entity - Domain Layer
export class InventoryItem {
  constructor(
    id,
    name,
    category,
    quantityInStorage,
    quantityInUse,
    quantityTotal,
    unit,
    location,
    addedBy,
    updatedBy,
    filePath,
    createdAt,
    updatedAt,
    description,
    source,
    serialNumber,
    receiptPath,
    imagePath,
  ) {
    this.id = id
    this.name = name
    this.category = category
    this.quantityInStorage = quantityInStorage
    this.quantityInUse = quantityInUse
    this.quantityTotal = quantityTotal
    this.unit = unit
    this.location = location
    this.addedBy = addedBy
    this.updatedBy = updatedBy
    this.filePath = filePath
    this.description = description
    this.source = source
    this.serialNumber = serialNumber
    this.receiptPath = receiptPath
    this.imagePath = imagePath
    this.createdAt = createdAt
    this.updatedAt = updatedAt
  }

  isLowStock(threshold = 10) {
    return this.quantityInStorage <= threshold
  }

  updateQuantity(newInStorage, newInUse) {
    this.quantityInStorage = newInStorage
    this.quantityInUse = newInUse
    this.quantityTotal = newInStorage + newInUse
    this.updatedAt = new Date()
  }
}
