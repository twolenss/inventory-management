import { Link, useSearchParams } from "react-router-dom";
import { LoadingState, ErrorState, EmptyState } from "../components/ProductStates";
import { useState } from "react";
import Swal from "sweetalert2";
import { getStockStatus } from "../utils/inventoryStats";

function StockBadge({ quantity }) {
  const status = getStockStatus(quantity);
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${status.className}`}>
      {status.label}
    </span>
  );
}

function Products({ product = [], isLoading, error, deletedProduct }) {
  const isUser = JSON.parse(localStorage.getItem("user"));
  const isAdmin = isUser?.role === "admin";
  const [searchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get("categoryId") || "all");

  const categoryOptions = product.reduce((options, item) => {
    if (item.category_id && !options.some((category) => category.id === item.category_id)) {
      options.push({
        id: item.category_id,
        name: item.category_name || `Category ${item.category_id}`,
      });
    }
    return options;
  }, []).sort((a, b) => a.name.localeCompare(b.name));

  const hasUncategorizedProducts = product.some((item) => !item.category_id);

  const filteredProd = product.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      (item.name || "").toLowerCase().includes(query) ||
      (item.description || "").toLowerCase().includes(query) ||
      (item.supplier || "").toLowerCase().includes(query);
    const matchesCategory =
      categoryFilter === "all" ||
      (categoryFilter === "uncategorized" ? !item.category_id : Number(item.category_id) === Number(categoryFilter));

    return matchesSearch && matchesCategory;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This product will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deletedProduct?.(id);

          await Swal.fire({
            title: "Deleted!",
            text: "The product has been deleted.",
            icon: "success",
            confirmButtonColor: "#3085d6",
          });
        } catch (deleteError) {
          await Swal.fire({
            title: "Error!",
            text: deleteError.message || "Failed to delete product.",
            icon: "error",
            confirmButtonColor: "#d33",
          });
        }
      }
    });
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  if (product.length === 0) {
    return (
      <div className="space-y-6 p-2 md:p-4">
        <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-3xl font-bold text-primary-text">Products</h2>
          {isAdmin && (
            <Link to="/products/add" className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2.5 font-medium text-primary-text transition hover:bg-[#e4b521]">
              Add Product
            </Link>
          )}
        </div>
        <EmptyState title="No products yet" message="Add your first product to start building inventory." />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-2 md:p-4">
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-bold text-primary-text">Products</h2>

        {isAdmin && (
          <Link to="/products/add" className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2.5 font-medium text-primary-text transition hover:bg-[#e4b521]">
            Add Product
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search products by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-4 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 sm:flex-1"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-4 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 sm:w-64"
          >
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
            {hasUncategorizedProducts && <option value="uncategorized">Uncategorized</option>}
          </select>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border border-border bg-surface px-4 py-2.5 font-medium text-secondary-text transition hover:bg-border"
          >
            Reset Search
          </button>
        </div>
      </div>

      {/* Products */}
      {filteredProd.length === 0 ? (
        <div className="rounded-2xl bg-surface p-8 text-center shadow-sm ring-1 ring-border/80">
          <p className="text-secondary-text">No products found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProd.map((products) => (
            <div key={products.id} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border/80">
              <h3 className="mb-2 text-xl font-semibold text-primary-text">{products.name}</h3>
              <p className="mb-4 line-clamp-2 text-sm text-secondary-text">
                {products.description || "No description provided."}
              </p>

              <div className="mb-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-secondary-text">Price:</span>
                  <span className="text-lg font-semibold text-primary-text">₱{products.price}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-secondary-text">Stock:</span>
                  <span className="flex items-center gap-2 text-sm text-primary-text">
                    <StockBadge quantity={products.stock_quantity} />
                    <span>{Number(products.stock_quantity) || 0} units</span>
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm font-medium text-secondary-text">Supplier:</span>
                  <span className="text-sm text-primary-text">{products.supplier || "—"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm font-medium text-secondary-text">Category:</span>
                  <span className="text-sm text-primary-text">{products.category_name || "Uncategorized"}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/products/${products.id}`}
                  className="flex-1 rounded-lg border border-accent px-3 py-2 text-center text-sm font-medium text-primary-text transition hover:bg-accent/10"
                >
                  View
                </Link>
                { isAdmin && (
                  <>
                  <Link
                    to={`/products/${products.id}/edit`}
                    className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-center text-sm font-medium text-primary-text transition hover:bg-border"
                  >
                    Edit
                  </Link>
                
                <button
                  type="button"
                  onClick={() => handleDelete(products.id)}
                  className="flex-1 rounded-lg border border-red-500 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  Delete
                </button>
                </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;
