import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Package, Pencil, Tag } from "lucide-react";
import { getSingleCategory } from "../services/categoryService";
import { getProducts } from "../services/productService";
import { EmptyState, ErrorState, LoadingState } from "../components/ProductStates";

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function CategoryDetails() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = getCurrentUser();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    async function fetchCategoryDetails() {
      try {
        setLoading(true);
        setError(null);

        const [categoryData, productsData] = await Promise.all([
          getSingleCategory(id),
          getProducts(id),
        ]);

        setCategory(categoryData);
        setProducts(productsData.products || []);
      } catch (err) {
        setError(err?.message || "Failed to load category");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchCategoryDetails();
    }
  }, [id]);

  if (loading) {
    return <LoadingState message="Loading category..." />;
  }

  if (error) {
    return <ErrorState title="Unable to load category." message={error} />;
  }

  if (!category) {
    return <EmptyState title="Category not found" message="The category you are looking for does not exist." />;
  }

  return (
    <div className="space-y-6 p-2 md:p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-secondary-text transition hover:bg-border"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-primary-text">{category.name}</h1>
            <p className="text-sm text-secondary-text">Products assigned to this category</p>
          </div>
        </div>

        {isAdmin && (
          <Link
            to={`/categories/${category.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-medium text-primary-text transition hover:bg-[#e4b521]"
          >
            <Pencil className="h-4 w-4" />
            Edit Category
          </Link>
        )}
      </div>

      <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border/80">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15">
            <Tag className="h-7 w-7 text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm leading-6 text-secondary-text">
              {category.description || "No description provided."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-secondary-text">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Created {formatDate(category.created_at)}
              </span>
              <span className="flex items-center gap-2 font-medium text-primary-text">
                <Package className="h-4 w-4 text-accent" />
                {products.length} {products.length === 1 ? "product" : "products"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold text-primary-text">Products in this category</h2>

        {products.length === 0 ? (
          <EmptyState
            title="No products in this category"
            message="Products assigned to this category will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <div key={product.id} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border/80">
                <h3 className="mb-2 text-xl font-semibold text-primary-text">{product.name}</h3>
                <p className="mb-5 text-lg font-semibold text-primary-text">₱{product.price}</p>

                <div className="flex gap-2">
                  <Link
                    to={`/products/${product.id}`}
                    className="flex-1 rounded-lg border border-accent px-3 py-2 text-center text-sm font-medium text-primary-text transition hover:bg-accent/10"
                  >
                    View
                  </Link>
                  {isAdmin && (
                    <Link
                      to={`/products/${product.id}/edit`}
                      className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-center text-sm font-medium text-primary-text transition hover:bg-border"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoryDetails;
