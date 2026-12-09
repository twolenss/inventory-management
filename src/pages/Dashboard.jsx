import { calculateInventoryStats, LOW_STOCK_THRESHOLD } from "../utils/inventoryStats";

function Dashboard({ product = [], stats = null }) {
  const calculatedStats = calculateInventoryStats(product);
  const inventoryStats = stats
    ? {
        totalProducts: Number(stats.totalProducts) || 0,
        totalStock: Number(stats.totalStock) || 0,
        lowStock: Number(stats.lowStock) || 0,
        outOfStock: Number(stats.outOfStock) || 0,
        totalInventoryValue: Number(stats.totalInventoryValue) || 0,
      }
    : calculatedStats;

  const displayProducts = product.slice(0, 5);

  return (
    <div className="space-y-8 bg-background p-2 md:p-4">
      <h1 className="text-3xl font-bold tracking-tight text-primary-text">Dashboard</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium text-secondary-text">Total Products</p>
          <p className="mt-2 text-3xl font-bold text-primary-text">{inventoryStats.totalProducts}</p>
        </div>

        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium text-secondary-text">Total Stock</p>
          <p className="mt-2 text-3xl font-bold text-primary-text">{inventoryStats.totalStock.toLocaleString()}</p>
        </div>

        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium text-secondary-text">Low Stock (≤ {LOW_STOCK_THRESHOLD})</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{inventoryStats.lowStock}</p>
        </div>

        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium text-secondary-text">Out of Stock</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{inventoryStats.outOfStock}</p>
        </div>

        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-medium text-secondary-text">Inventory Value</p>
          <p className="mt-2 text-3xl font-bold text-accent">
            ₱ {inventoryStats.totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <h2 className="mb-4 text-2xl font-semibold text-primary-text">Recently Added Products</h2>

        <div className="space-y-3">
          {displayProducts.length > 0 ? (
            displayProducts.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-background p-4"
              >
                <div>
                  <p className="font-medium text-primary-text">{item.name}</p>
                  <p className="text-sm text-secondary-text">
                    {item.category_name || "Uncategorized"} · {Number(item.stock_quantity) || 0} in stock
                  </p>
                </div>
                <p className="text-lg font-semibold text-primary-text">₱{item.price}</p>
              </div>
            ))
          ) : (
            <p className="text-secondary-text">No products available.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
