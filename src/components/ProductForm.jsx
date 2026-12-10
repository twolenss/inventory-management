import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { getCategories } from "../services/categoryService";
import { ArrowLeft, Box, FileText, Package, PhilippinePeso, Save, Tag, Truck, X, AlertCircle } from "lucide-react";

// Separate InputField component outside of ProductForm to prevent recreation
const InputField = ({ id, label, icon: Icon, type = "text", value, onChange, placeholder, error, ...props }) => (
  <div className="space-y-2">
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-secondary-text">
      <Icon className="h-4 w-4" />
      {label}
    </label>
    {type === "textarea" ? (
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border ${error ? "border-red-300" : "border-border"} bg-background px-4 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20`}
        rows="4"
        {...props}
      />
    ) : (
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border ${error ? "border-red-300" : "border-border"} bg-background px-4 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20`}
        {...props}
      />
    )}
    {error && (
      <p className="flex items-center gap-1 text-sm text-red-500">
        <AlertCircle className="h-3 w-3" />
        {error}
      </p>
    )}
  </div>
);

const SelectField = ({ id, label, icon: Icon, value, onChange, error, children, disabled = false, ...props }) => (
  <div className="space-y-2">
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-secondary-text">
      <Icon className="h-4 w-4" />
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full rounded-xl border ${error ? "border-red-300" : "border-border"} bg-background px-4 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-60`}
      {...props}
    >
      {children}
    </select>
    {error && (
      <p className="flex items-center gap-1 text-sm text-red-500">
        <AlertCircle className="h-3 w-3" />
        {error}
      </p>
    )}
  </div>
);

function ProductForm({ mode = "add", initialData = null, onSubmit }) {
  const [name, setName] = useState(() => initialData?.name ?? "");
  const [description, setDescription] = useState(() => initialData?.description ?? "");
  const [categoryId, setCategoryId] = useState(() => initialData?.category_id?.toString() ?? "");
  const [price, setPrice] = useState(() => initialData?.price?.toString() ?? "");
  const [stock, setStock] = useState(() => initialData?.stock_quantity?.toString() ?? "0");
  const [supplier, setSupplier] = useState(() => initialData?.supplier ?? "");
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchCategories() {
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        const data = await getCategories();

        if (active) {
          setCategories(data.categories || []);
        }
      } catch (err) {
        if (active) {
          setCategoriesError(err.message || "Failed to load categories");
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) newErrors.name = "Product name is required";
    if (!price || Number(price) <= 0) newErrors.price = "Price must be greater than 0";
    if (!categoryId) newErrors.categoryId = "Category is required";
    if (mode === "add" && stock.trim() !== "") {
      const stockNumber = Number(stock);
      if (!Number.isInteger(stockNumber) || stockNumber < 0) {
        newErrors.stock = "Stock quantity must be a non-negative integer";
      }
    }
    if (supplier.trim().length > 100) {
      newErrors.supplier = "Supplier must be 100 characters or fewer";
    }

    return newErrors;
  };

  // Check if form has any input
  const hasFormInput = () => {
    const hasStockInput = stock.trim() !== "" && stock.trim() !== "0";
    return Boolean(name.trim() || price.trim() || categoryId || description.trim() || supplier.trim() || hasStockInput);
  };

  // Handle cancel/back navigation
  const handleCancel = () => {
    if (hasFormInput()) {
      Swal.fire({
        title: "Discard changes?",
        text: "You have unsaved changes. Are you sure you want to leave?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Yes, discard",
        cancelButtonText: "No, stay",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/products");
        }
      });
    } else {
      navigate("/products");
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    if (!onSubmit) {
      setIsSubmitting(false);
      return;
    }

    const data = {
      name: name.trim(),
      price: Number(price),
      category_id: Number(categoryId),
      description: description.trim() || null,
      supplier: supplier.trim() || null,
    };

    if (mode === "add") {
      data.stock_quantity = stock.trim() === "" ? 0 : Number(stock);
    }

    console.log("Submitting form data:", data);

    try {
      // Call the onSubmit prop function
      const createdProduct = await onSubmit(data);
      console.log("Saved product from API:", createdProduct.product || createdProduct);
      // Show success message
      await Swal.fire({
        title: "Success!",
        text: `Product ${mode === "add" ? "added" : "updated"} successfully.`,
        icon: "success",
        confirmButtonColor: "#3085d6",
      });

      // Clear form only on success (for add mode)
      if (mode === "add") {
        setName("");
        setDescription("");
        setPrice("");
        setCategoryId("");
        setStock("0");
        setSupplier("");
      }

      // Navigate back to products page
      navigate("/products");
    } catch (error) {
      console.error("Form submission error:", error);
      await Swal.fire({
        title: "Error!",
        text: error.message || "Failed to save product. Please try again.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const isAddMode = mode === "add";
  const buttonText = isAddMode ? "Add Product" : "Update Product";
  const pageTitle = isAddMode ? "Add Product" : "Edit Product";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-secondary-text transition hover:bg-border"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Inventory
          </button>
          <div>
            <h1 className="text-2xl font-bold text-primary-text">{pageTitle}</h1>
            <p className="text-sm text-secondary-text">{isAddMode ? "Fill in product details" : "Update product information"}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-border/50 sm:p-8">
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <InputField
            id="name"
            label="Product Name"
            icon={Package}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Premium Wireless Headphones"
            error={errors.name}
            required
          />

          <SelectField
            id="categoryId"
            label="Category"
            icon={Tag}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            error={errors.categoryId || categoriesError}
            disabled={categoriesLoading || Boolean(categoriesError) || categories.length === 0}
            required
          >
            <option value="">
              {categoriesLoading
                ? "Loading categories..."
                : categoriesError
                  ? "Unable to load categories"
                  : categories.length === 0
                    ? "No categories available"
                    : "Select a category"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>

          <InputField
            id="price"
            label="Price"
            icon={PhilippinePeso}
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            error={errors.price}
            required
          />

          <InputField
            id="stock"
            label={isAddMode ? "Initial Stock Quantity" : "Current Stock"}
            icon={Box}
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="0"
            min="0"
            step="1"
            error={errors.stock}
            disabled={!isAddMode}
          />

          <InputField
            id="supplier"
            label="Supplier"
            icon={Truck}
            type="text"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="Supplier name"
            maxLength="100"
            error={errors.supplier}
          />
        </div>

        <div className="mt-6">
          <InputField
            id="description"
            label="Description"
            icon={FileText}
            type="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the product features, specifications, and other details..."
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 font-medium text-secondary-text transition hover:bg-border sm:order-2"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-accent to-[#e4b521] px-6 py-3 font-medium text-primary-text transition-all hover:shadow-lg hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary-text border-t-transparent"></span>
                Processing...
              </>
            ) : (
              buttonText
            )}
          </button>
        </div>
      </form>

      {/* Form Guidelines - Updated with comments */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-blue-50 p-4 ring-1 ring-blue-100">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800">Required Fields</p>
              <p className="text-xs text-blue-700">Name, price, and category are required</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-100">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800">Note</p>
              <p className="text-xs text-amber-700">Stock changes are tracked as transactions</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-green-50 p-4 ring-1 ring-green-100">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2">
              <PhilippinePeso className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-green-800">Data Structure</p>
              <p className="text-xs text-green-700">Products include inventory fields</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductForm;
