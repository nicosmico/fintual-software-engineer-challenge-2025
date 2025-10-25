import { Portfolio } from "./portfolio.ts";
import { Stock, StockName } from "./stock.ts";

function main() {
  // 0. Stocks instances
  const stocks: Stock[] = [
    new Stock(StockName.META),
    new Stock(StockName.APPL),
    new Stock(StockName.AMZN)
  ]

  // 1. Create portfolio
  const initialPortfolioStocks = [
    { stockName: StockName.META, quantity: 10 },
    { stockName: StockName.APPL, quantity: 7 }
  ]
  const portfolio = new Portfolio(initialPortfolioStocks)

  // 2. Update target distribution
  const newAllocatedStocks = [
    { stockName: StockName.META, distributionTarget: 0.3 },
    { stockName: StockName.APPL, distributionTarget: 0.6 },
    { stockName: StockName.AMZN, distributionTarget: 0.1 }
  ]
  portfolio.setAllocatedStocks(newAllocatedStocks)

  // 3. Rebalance porfolio
  const rebalanceResult = portfolio.rebalance(stocks)
  console.log(rebalanceResult)
}

main();