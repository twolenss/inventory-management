import { useCallback, useEffect, useState } from "react";
import { deleteCategory, getCategories } from "../services/categoryService";

const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || "An error occurred while fetching categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const deletedCategory = async (id) => {
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((category) => category.id !== Number(id)));
    } catch (err) {
      setError(err.message || "Failed to delete category");
      throw err;
    }
  };

  return { categories, error, isLoading, deletedCategory, refreshCategories: loadCategories };
};

export default useCategories;
