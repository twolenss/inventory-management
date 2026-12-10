import { useParams, Link } from "react-router-dom";
import { LoadingState, ErrorState, EmptyState } from "../components/ProductStates";
import { useEffect, useState } from "react";
import { getSingleProduct } from "../services/productService";
import { getStockStatus } from "../utils/inventoryStats";
import StockTransactionPanel from "../components/StockTransactionPanel";

function ProductsDetails({ onInventoryChange }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const data = await getSingleProduct(id);
        setProduct(data);
        setError(null);
      } catch (err) {
        setError("Failed to load product details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState>
        <p>{error}</p>
        <Link to="/products">Back to Products</Link>
      </ErrorState>
    );
  }

  if (!product) {
    return <EmptyState />;
  }

  const stockStatus = getStockStatus(product.stock_quantity);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border sm:p-8">
      <h1 className="mb-6 text-3xl font-bold text-primary-text">{product.name}</h1>

      <div className="space-y-6">
        <div className="rounded-lg bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-secondary-text">Product ID</p>
              <p className="text-lg font-semibold text-primary-text">{product.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-text">Price</p>
              <p className="text-2xl font-bold text-primary-text">₱{product.price}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-text">Category</p>
              <p className="text-lg font-semibold text-primary-text">{product.category_name || "Uncategorized"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-text">Stock</p>
              <p className="flex items-center gap-2 text-lg font-semibold text-primary-text">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${stockStatus.className}`}>
                  {stockStatus.label}
                </span>
                {Number(product.stock_quantity) || 0} units
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-text">Supplier</p>
              <p className="text-lg font-semibold text-primary-text">{product.supplier || "—"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-background p-4">
          <p className="mb-2 text-sm font-medium text-secondary-text">Description</p>
          <p className="text-primary-text">{product.description || "No description provided."}</p>
        </div>

        <StockTransactionPanel
          productId={product.id}
          isAdmin={isAdmin}
          onTransactionComplete={(updatedProduct) => {
            setProduct(updatedProduct);
            onInventoryChange?.();
          }}
        />
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link to="/products" className="rounded-lg border border-border bg-background px-4 py-2 text-primary-text transition hover:bg-border">
          Back to Products
        </Link>

        {isAdmin && (
          <Link to={`/products/${product.id}/edit`} className="rounded-lg bg-accent px-4 py-2 text-primary-text transition hover:bg-[#e4b521]">
            Edit Product
          </Link>
        )}
      </div>
    </div>
  );
}

export default ProductsDetails;
