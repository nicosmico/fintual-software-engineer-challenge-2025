export enum StockName {
  META = 'META',
  APPL = 'APPL',
  AMZN = 'AMZN',
}

export class Stock {
  public readonly name: StockName // Unique name

  constructor(name: StockName) {
    this.name = name
  }

  public currentPrice(): number {
    return getFakePrice(this.name)
  }
}

/**
 * Simulates an API request to get current price
 */
function getFakePrice(stockName: StockName) {
  const fakePrices: Record<StockName, number> = {
    [StockName.META]: 300.0,
    [StockName.APPL]: 400.0,
    [StockName.AMZN]: 100.0,
  }
  return fakePrices[stockName]
}