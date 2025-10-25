// main_test.ts (o portfolio.test.ts)

import {
  assert,
  assertEquals,
  assertThrows,
  assertAlmostEquals,
} from "https://deno.land/std@0.208.0/assert/mod.ts";
import { Portfolio } from "../src/portfolio.ts"; // Asumo que tus paths son correctos
import { Stock, StockName } from "../src/stock.ts";   // Asumo que tus paths son correctos

// Precios (de tu implementación): META=300, APPL=400, AMZN=100
const stocks: Stock[] = [
  new Stock(StockName.META),
  new Stock(StockName.APPL),
  new Stock(StockName.AMZN),
];

Deno.test("Portfolio Constructor", async (t) => {
  await t.step("debe crear un portafolio exitosamente", () => {
    // Usando decimales
    const current = [{ stockName: StockName.META, quantity: 10.5 }];
    const portfolio = new Portfolio(current);
    assert(portfolio instanceof Portfolio);
  });

  await t.step("debe fallar si las acciones actuales tienen duplicados", () => {
    const current = [
      { stockName: StockName.META, quantity: 10.5 },
      { stockName: StockName.META, quantity: 5.2 },
    ];
    assertThrows(
      () => new Portfolio(current),
      Error,
      "Current stocks must have unique stocks names"
    );
  });

  await t.step("debe fallar si una acción actual tiene cantidad negativa", () => {
    const current = [{ stockName: StockName.META, quantity: -5.5 }];
    assertThrows(
      () => new Portfolio(current),
      Error,
      "Current stocks must have only positive quantities"
    );
  });

  await t.step("debe fallar si una acción actual tiene cantidad cero", () => {
    const current = [{ stockName: StockName.META, quantity: 0 }];
    assertThrows(
      () => new Portfolio(current),
      Error,
      "Current stocks must have only positive quantities"
    );
  });

  await t.step("debe permitir crear un portafolio vacío", () => {
    const portfolio = new Portfolio([]);
    assert(portfolio instanceof Portfolio);
  });
});

Deno.test("Portfolio.setAllocatedStocks", async (t) => {
  // Este test usa la lógica que tú definiste (requiere suma == 1)
  const portfolio = new Portfolio([]);

  await t.step("debe asignar exitosamente un objetivo (suma = 1)", () => {
    const allocated = [
      { stockName: StockName.META, distributionTarget: 0.5 },
      { stockName: StockName.APPL, distributionTarget: 0.5 },
    ];
    portfolio.setAllocatedStocks(allocated);
  });

  await t.step("debe fallar si las acciones objetivo tienen duplicados", () => {
    const allocated = [
      { stockName: StockName.META, distributionTarget: 0.2 },
      { stockName: StockName.META, distributionTarget: 0.3 },
    ];
    assertThrows(
      () => portfolio.setAllocatedStocks(allocated),
      Error,
      "Allocated stocks must have unique stocks names"
    );
  });

  await t.step("debe fallar si una acción objetivo tiene target negativo", () => {
    const allocated = [
      { stockName: StockName.META, distributionTarget: -0.2 },
    ];
    assertThrows(
      () => portfolio.setAllocatedStocks(allocated),
      Error,
      "Allocated stocks must have only positive distribution targets"
    );
  });

  await t.step("debe fallar si la suma del objetivo es > 1", () => {
    const allocated = [
      { stockName: StockName.META, distributionTarget: 0.8 },
      { stockName: StockName.APPL, distributionTarget: 0.3 },
    ];
    assertThrows(
      () => portfolio.setAllocatedStocks(allocated),
      Error,
      "Allocated stocks must have a total distribution target equal to 1 or 0"
    );
  });

  await t.step("debe fallar si la suma del objetivo es < 1", () => {
    const allocated = [
      { stockName: StockName.META, distributionTarget: 0.8 },
      { stockName: StockName.APPL, distributionTarget: 0.1 },
    ];
    assertThrows(
      () => portfolio.setAllocatedStocks(allocated),
      Error,
      "Allocated stocks must have a total distribution target equal to 1 or 0"
    );
  });
});

Deno.test("Portfolio.getCurrentCapital", () => {
  const current = [
    { stockName: StockName.META, quantity: 10.5 }, // 10.5 * 300 = 3150
    { stockName: StockName.APPL, quantity: 5.25 }, // 5.25 * 400 = 2100
  ];
  const portfolio = new Portfolio(current);
  // Total = 5250
  assertAlmostEquals(portfolio.getCurrentCapital(stocks), 5250);

  const emptyPortfolio = new Portfolio([]);
  assertEquals(emptyPortfolio.getCurrentCapital(stocks), 0);
});

Deno.test("Portfolio.rebalance", async (t) => {

  await t.step("debe rebalancear (comprar, vender y añadir) con decimales", () => {
    // Capital: (10.5 * 300) + (7.2 * 400) = 3150 + 2880 = 6030
    const portfolio = new Portfolio([
      { stockName: StockName.META, quantity: 10.5 },
      { stockName: StockName.APPL, quantity: 7.2 },
    ]);

    // Target: META = 6030 * 0.3 = 1809 (6.03 acciones)
    //         APPL = 6030 * 0.6 = 3618 (9.045 acciones)
    //         AMZN = 6030 * 0.1 = 603  (6.03 acciones)
    portfolio.setAllocatedStocks([
      { stockName: StockName.META, distributionTarget: 0.3 },
      { stockName: StockName.APPL, distributionTarget: 0.6 },
      { stockName: StockName.AMZN, distributionTarget: 0.1 },
    ]);

    const result = portfolio.rebalance(stocks);

    // Vender META: Tienes 10.5, quieres 6.03. Vender 4.47
    // Comprar APPL: Tienes 7.2, quieres 9.045. Comprar 1.845
    // Comprar AMZN: Tienes 0, quieres 6.03. Comprar 6.03

    assertEquals(result.sold.length, 1);
    assertAlmostEquals(result.sold[0].quantity, 4.47);
    assertEquals(result.sold[0].stockName, StockName.META);

    assertEquals(result.bought.length, 2);
    const applOrder = result.bought.find(s => s.stockName === StockName.APPL);
    const amznOrder = result.bought.find(s => s.stockName === StockName.AMZN);

    assert(applOrder);
    assertAlmostEquals(applOrder.quantity, 1.845);

    assert(amznOrder);
    assertAlmostEquals(amznOrder.quantity, 6.03);
  });

  await t.step("debe vender acciones que ya no están en el objetivo", () => {
    // Capital: (10.5 * 300) + (5.25 * 400) = 3150 + 2100 = 5250
    const portfolio = new Portfolio([
      { stockName: StockName.META, quantity: 10.5 },
      { stockName: StockName.APPL, quantity: 5.25 },
    ]);

    // Target: META = 5250 * 1.0 = 5250 (17.5 acciones)
    portfolio.setAllocatedStocks([
      { stockName: StockName.META, distributionTarget: 1.0 },
    ]);

    const result = portfolio.rebalance(stocks);

    // Comprar META: Tienes 10.5, quieres 17.5. Comprar 7.0
    // Vender APPL: Tienes 5.25, quieres 0. Vender 5.25
    assertEquals(result.sold.length, 1);
    assertEquals(result.sold[0].stockName, StockName.APPL);
    assertAlmostEquals(result.sold[0].quantity, 5.25);

    assertEquals(result.bought.length, 1);
    assertEquals(result.bought[0].stockName, StockName.META);
    assertAlmostEquals(result.bought[0].quantity, 7.0);
  });

  await t.step("no debe hacer nada si ya está balanceado", () => {
    // Capital: 10.5 * 300 = 3150
    const portfolio = new Portfolio([
      { stockName: StockName.META, quantity: 10.5 },
    ]);
    // Target: 100% META (Target = 3150 / 300 = 10.5 acciones)
    portfolio.setAllocatedStocks([
      { stockName: StockName.META, distributionTarget: 1.0 },
    ]);

    const result = portfolio.rebalance(stocks);

    // El target (10.5 acciones) es igual al actual (10.5 acciones)
    assertEquals(result.sold, []);
    assertEquals(result.bought, []);
  });

  await t.step("debe vender todo si el objetivo está vacío", () => {
    const portfolio = new Portfolio([
      { stockName: StockName.META, quantity: 10.5 },
      { stockName: StockName.APPL, quantity: 5.25 },
    ]);

    portfolio.setAllocatedStocks([]); // Objetivo vacío

    const result = portfolio.rebalance(stocks);

    assertEquals(result.bought, []);
    assertEquals(result.sold.length, 2);
    assert(result.sold.some(s => s.stockName === StockName.META && s.quantity === 10.5));
    assert(result.sold.some(s => s.stockName === StockName.APPL && s.quantity === 5.25));
  });

  await t.step("no debe comprar nada si el portafolio está vacío (capital 0)", () => {
    const portfolio = new Portfolio([]); // Capital 0

    portfolio.setAllocatedStocks([
      { stockName: StockName.META, distributionTarget: 0.5 },
      { stockName: StockName.APPL, distributionTarget: 0.5 },
    ]);

    const result = portfolio.rebalance(stocks);

    // Target (META): 0 * 0.5 = 0. (0 / 300) = 0 acciones
    // Target (APPL): 0 * 0.5 = 0. (0 / 400) = 0 acciones
    assertEquals(result.sold, []);
    // Comprará 0 de cada una
    assert(result.bought.every(s => s.quantity === 0));
  });
});