import CategoryForm from "../components/CategoryForm";
import { createCategory } from "../services/categoryService";

function AddCategory() {
  const handleCreate = async (formData) => {
    return await createCategory(formData);
  };

  return <CategoryForm mode="add" onSubmit={handleCreate} />;
}

export default AddCategory;
