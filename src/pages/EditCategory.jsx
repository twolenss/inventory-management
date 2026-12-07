import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CategoryForm from "../components/CategoryForm";
import { getSingleCategory, updateCategory } from "../services/categoryService";

function EditCategory() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCategory() {
      try {
        setLoading(true);
        setError(null);

        const data = await getSingleCategory(id);
        setCategory(data);
      } catch (err) {
        setError(err?.message || "Failed to load category");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchCategory();
    }
  }, [id]);

  if (loading) {
    return <div className="py-8 text-center text-secondary-text">Loading...</div>;
  }

  if (error) {
    return <div className="py-8 text-center text-primary-text">{error}</div>;
  }

  if (!category) {
    return <div className="py-8 text-center text-primary-text">Category not found</div>;
  }

  const handleUpdate = async (formData) => {
    return await updateCategory(formData, id);
  };

  return <CategoryForm key={category.id} mode="edit" initialData={category} onSubmit={handleUpdate} />;
}

export default EditCategory;
