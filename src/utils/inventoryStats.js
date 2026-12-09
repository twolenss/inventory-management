export const LOW_STOCK_THRESHOLD = 5;

export function getStockStatus(stockQuantity) {
  const stock = Number(stockQuantity) || 0;

  if (stock === 0) {
    return {
      label: "Out of Stock",
      className: "bg-red-100 text-red-700 ring-red-200",
    };
  }

  if (stock <= LOW_STOCK_THRESHOLD) {
    return {
      label: "Low Stock",
      className: "bg-amber-100 text-amber-700 ring-amber-200",
    };
  }

  return {
    label: "In Stock",
    className: "bg-green-100 text-green-700 ring-green-200",
  };
}

export function calculateInventoryStats(products = []) {
  const stats = {
    totalProducts: products.length,
    totalStock: 0,
    lowStock: 0,
    outOfStock: 0,
    totalInventoryValue: 0,
  };

  for (const product of products) {
    const stock = Number(product.stock_quantity) || 0;
    const price = Number(product.price) || 0;

    stats.totalStock += stock;
    stats.totalInventoryValue += price * stock;

    if (stock === 0) {
      stats.outOfStock += 1;
    } else if (stock <= LOW_STOCK_THRESHOLD) {
      stats.lowStock += 1;
    }
  }

  return stats;
}
