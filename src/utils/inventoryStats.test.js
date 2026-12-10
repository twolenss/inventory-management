import { describe, expect, it } from "vitest";
import { calculateInventoryStats, getStockStatus, LOW_STOCK_THRESHOLD } from "./inventoryStats";

describe("getStockStatus", () => {
  it("marks zero stock as out of stock", () => {
    expect(getStockStatus(0).label).toBe("Out of Stock");
  });

  it("marks stock up to the low-stock threshold as low stock", () => {
    expect(getStockStatus(LOW_STOCK_THRESHOLD).label).toBe("Low Stock");
  });

  it("marks stock above the threshold as in stock", () => {
    expect(getStockStatus(LOW_STOCK_THRESHOLD + 1).label).toBe("In Stock");
  });
});

describe("calculateInventoryStats", () => {
  it("calculates dashboard inventory statistics from products", () => {
    const stats = calculateInventoryStats([
      { price: 100, stock_quantity: 0 },
      { price: 200, stock_quantity: 3 },
      { price: 50, stock_quantity: 10 },
    ]);

    expect(stats).toEqual({
      totalProducts: 3,
      totalStock: 13,
      lowStock: 1,
      outOfStock: 1,
      totalInventoryValue: 1100,
    });
  });

  it("handles missing or invalid values safely", () => {
    const stats = calculateInventoryStats([
      { price: "25.50", stock_quantity: "2" },
      {},
    ]);

    expect(stats.totalProducts).toBe(2);
    expect(stats.totalStock).toBe(2);
    expect(stats.lowStock).toBe(1);
    expect(stats.outOfStock).toBe(1);
    expect(stats.totalInventoryValue).toBe(51);
  });
});
