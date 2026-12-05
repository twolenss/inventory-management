import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AlertCircle, ArrowLeft, FileText, Save, Tag, X } from "lucide-react";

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

function CategoryForm({ mode = "add", initialData = null, onSubmit }) {
  const [name, setName] = useState(() => initialData?.name ?? "");
  const [description, setDescription] = useState(() => initialData?.description ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const hasFormInput = () => name.trim() || description.trim();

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
          navigate("/categories");
        }
      });
    } else {
      navigate("/categories");
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Category name is required";
    } else if (name.trim().length > 100) {
      newErrors.name = "Category name must be 100 characters or fewer";
    }

    return newErrors;
  };

  async function handleSubmit(event) {
    event.preventDefault();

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
      description: description.trim() || null,
    };

    try {
      await onSubmit(data);

      await Swal.fire({
        title: "Success!",
        text: `Category ${mode === "add" ? "added" : "updated"} successfully.`,
        icon: "success",
        confirmButtonColor: "#3085d6",
      });

      if (mode === "add") {
        setName("");
        setDescription("");
      }

      navigate("/categories");
    } catch (error) {
      await Swal.fire({
        title: "Error!",
        text: error.message || "Failed to save category. Please try again.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const isAddMode = mode === "add";
  const buttonText = isAddMode ? "Add Category" : "Update Category";
  const pageTitle = isAddMode ? "Add Category" : "Edit Category";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-secondary-text transition hover:bg-border"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </button>
          <div>
            <h1 className="text-2xl font-bold text-primary-text">{pageTitle}</h1>
            <p className="text-sm text-secondary-text">
              {isAddMode ? "Create a new product category" : "Update category information"}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-border/50 sm:p-8">
        <div className="space-y-6">
          <InputField
            id="name"
            label="Category Name"
            icon={Tag}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g., Electronics, Furniture, Supplies"
            error={errors.name}
            required
            maxLength={100}
          />

          <InputField
            id="description"
            label="Description (Optional)"
            icon={FileText}
            type="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe what belongs in this category..."
            error={errors.description}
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
    </div>
  );
}

export default CategoryForm;
