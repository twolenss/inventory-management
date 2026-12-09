import { Link } from "react-router-dom";
import { useState } from "react";
import Swal from "sweetalert2";
import { ArrowRight, CalendarDays, Package, Pencil, Search, Tag, Trash2 } from "lucide-react";
import useCategories from "../hooks/useCategories";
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

function Categories({ product = [] }) {
  const { categories, error, isLoading, deletedCategory } = useCategories();
  const [searchQuery, setSearchQuery] = useState("");
  const user = getCurrentUser();
  const isAdmin = user?.role === "admin";
  const productCounts = product.reduce((counts, item) => {
    const key = item.category_id ?? "uncategorized";
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});

  const getProductCount = (category) => category.product_count ?? productCounts[category.id] ?? 0;

  const filteredCategories = categories.filter((category) => {
    const query = searchQuery.toLowerCase();
    return (
      (category.name || "").toLowerCase().includes(query) ||
      (category.description || "").toLowerCase().includes(query)
    );
  });

  const resetFilters = () => {
    setSearchQuery("");
  };

  const handleDelete = (category) => {
    Swal.fire({
      title: "Are you sure?",
      text: `"${category.name}" will be permanently deleted.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deletedCategory(category.id);

          await Swal.fire({
            title: "Deleted!",
            text: "The category has been deleted.",
            icon: "success",
            confirmButtonColor: "#3085d6",
          });
        } catch (deleteError) {
          await Swal.fire({
            title: "Error!",
            text: deleteError.message || "Failed to delete category.",
            icon: "error",
            confirmButtonColor: "#d33",
          });
        }
      }
    });
  };

  if (isLoading) {
    return <LoadingState message="Loading categories..." />;
  }

  if (error) {
    return <ErrorState title="Unable to load categories." message={error} />;
  }

  return (
    <div className="space-y-6 p-2 md:p-4">
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-primary-text">Categories</h2>
          <p className="mt-1 text-sm text-secondary-text">
            Organize your inventory into reusable product categories.
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/categories/add"
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2.5 font-medium text-primary-text transition hover:bg-[#e4b521]"
          >
            Add Category
          </Link>
        )}
      </div>

      {categories.length > 0 && (
        <div className="rounded-2xl bg-surface p-4 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-text" />
              <input
                type="text"
                placeholder="Search categories by name or description..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full rounded-md border border-border bg-background py-3 pl-10 pr-4 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md border border-border bg-surface px-4 py-2.5 font-medium text-secondary-text transition hover:bg-border"
            >
              Reset Search
            </button>
          </div>

          <p className="text-sm text-secondary-text">
            Showing {filteredCategories.length} of {categories.length} categories
          </p>
        </div>
      )}

      {categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          message="Add your first category to start organizing products."
        />
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-surface p-8 text-center shadow-sm ring-1 ring-border/80">
          <p className="text-secondary-text">No categories found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCategories.map((category) => (
            <div key={category.id} className="flex flex-col rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border/80">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15">
                  <Tag className="h-6 w-6 text-accent" />
                </div>
                <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-secondary-text ring-1 ring-border/60">
                  ID: {category.id}
                </span>
              </div>

              <h3 className="mb-2 text-xl font-semibold text-primary-text">
                <Link to={`/categories/${category.id}`} className="transition hover:text-accent">
                  {category.name}
                </Link>
              </h3>
              <p className="mb-5 flex-1 text-sm leading-6 text-secondary-text">
                {category.description || "No description provided."}
              </p>

              <div className="mb-5 flex items-center justify-between gap-4 border-t border-border/30 pt-4 text-sm text-secondary-text">
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Created {formatDate(category.created_at)}
                </span>
                <span className="flex items-center gap-2 font-medium text-primary-text">
                  <Package className="h-4 w-4 text-accent" />
                  {getProductCount(category)} {getProductCount(category) === 1 ? "product" : "products"}
                </span>
              </div>

              <Link
                to={`/categories/${category.id}`}
                className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-accent transition hover:text-accent-warm"
              >
                View products in this category
                <ArrowRight className="h-4 w-4" />
              </Link>

              {isAdmin && (
                <div className="flex gap-2">
                  <Link
                    to={`/categories/${category.id}/edit`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-primary-text transition hover:bg-border"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Categories;
