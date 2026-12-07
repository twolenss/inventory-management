import { useEffect, useState } from "react";
import { deleteCategory, getCategories } from "../services/categoryService";

const getCategoryList = async () => {
  const data = await getCategories();
  return data.categories || [];
};

const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCategoryList()
      .then((categoryList) => {
        if (active) {
          setError(null);
          setCategories(categoryList);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "An error occurred while fetching categories");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshCategories = async () => {
    setLoading(true);
    setError(null);

    try {
      setCategories(await getCategoryList());
    } catch (err) {
      setError(err.message || "An error occurred while fetching categories");
    } finally {
      setLoading(false);
    }
  };

  const deletedCategory = async (id) => {
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((category) => category.id !== Number(id)));
    } catch (err) {
      setError(err.message || "Failed to delete category");
      throw err;
    }
  };

  return { categories, error, isLoading, deletedCategory, refreshCategories };
};

export default useCategories;
