import { Stock, StockName } from "./stock.ts";

export class Portfolio {
  private currentStocks: PortfolioStock[] = []
  private allocatedStocks: AllocatedStock[] = []

  constructor(currentStocks: PortfolioStock[]) {
    if (!this.hasUniqueStockNames(currentStocks)) {
      throw new Error('Current stocks must have unique stocks names')
    }

    const hasOnlyPositiveValues = currentStocks.every(cs => cs.quantity > 0)
    if (!hasOnlyPositiveValues) {
      throw new Error('Current stocks must have only positive quantities')
    }

    this.currentStocks = currentStocks
  }

  public setAllocatedStocks(newAllocatedStocks: AllocatedStock[]) {
    if (!this.hasUniqueStockNames(newAllocatedStocks)) {
      throw new Error('Allocated stocks must have unique stocks names')
    }

    const hasOnlyPositiveValues = newAllocatedStocks.every(allocatedStock => allocatedStock.distributionTarget > 0)
    if (!hasOnlyPositiveValues) {
      throw new Error('Allocated stocks must have only positive distribution targets')
    }

    const totalPercent = newAllocatedStocks.reduce((total, stock) => (total + stock.distributionTarget), 0)
    const validDistribution = Number(totalPercent.toFixed(2)) === 1 || totalPercent === 0;
    if (!validDistribution) {
      throw new Error('Allocated stocks must have a total distribution target equal to 1 or 0')
    }

    this.allocatedStocks = newAllocatedStocks
  }

  public rebalance(stocks: Stock[]): RebalanceResult {
    const result: RebalanceResult = {
      sold: [],
      bought: []
    }

    this.allocatedStocks.forEach(allocatedStock => {
      const totalTargetAmount = this.getCurrentCapital(stocks) * allocatedStock.distributionTarget

      const stock = stocks.find(stock => stock.name === allocatedStock.stockName)
      const currentPrice = stock?.currentPrice() ?? 0
      const newQuantity = currentPrice ? totalTargetAmount / currentPrice : 0

      const currentStock = this.currentStocks.find(stock => stock.stockName === allocatedStock.stockName)
      if (!currentStock) {
        result.bought.push({
          stockName: allocatedStock.stockName,
          quantity: newQuantity
        })     
        return   
      }

      if (currentStock.quantity < newQuantity) {
        result.bought.push({
          stockName: allocatedStock.stockName,
          quantity: newQuantity - currentStock.quantity
        })     
        return 
      }

      if (currentStock.quantity > newQuantity) {
        result.sold.push({
          stockName: allocatedStock.stockName,
          quantity: currentStock.quantity - newQuantity
        })     
        return 
      }
    })

    // Check for stocks that the portfolio doesn't want anymore
    this.currentStocks.forEach(currentStock => {
      const existsInAllocated = this.allocatedStocks
        .find(allocatedStock => allocatedStock.stockName === currentStock.stockName)

      if (!existsInAllocated) {
        result.sold.push({
          stockName: currentStock.stockName,
          quantity: currentStock.quantity
        })
      }
    })

    return result;
  }

  public getCurrentCapital(stocks: Stock[]): number {
    return this.currentStocks.reduce((total, currentStock) => {
      const stock = stocks.find(stock => stock.name === currentStock.stockName)
      return total + ((stock?.currentPrice() ?? 0) * currentStock.quantity);
    }, 0)
  }

  private hasUniqueStockNames(collection: (PortfolioStock|AllocatedStock)[]) {
    const currentStocksNames = collection.map(s => s.stockName)
    const uniqueStocksNames = new Set(collection.map(s => s.stockName))
    return currentStocksNames.length === uniqueStocksNames.size
  }
}

type PortfolioStock = {
  quantity: number,
  stockName: StockName
}

type AllocatedStock = {
  distributionTarget: number,
  stockName: StockName
}

type RebalanceStock = {
  stockName: StockName,
  quantity: number
}
type RebalanceResult = {
  sold: RebalanceStock[],
  bought: RebalanceStock[]
}