import { getProducts, createProduct, updateProduct, deleteProduct } from "../services/productService";
import { useEffect, useState } from "react";

const useProducts = (token) => {
  const [product, setProduct] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProducts();
        setProduct(data.products)
      } catch (err) {
        setError(err.message || "An error occurred while fetching products");
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchProducts();
    }
  }, [token]);

  const createdProduct = async (product) => {
    const createdProduct = await createProduct(product);
    setProduct((prevProduct) => [...prevProduct, createdProduct.product]);
    return createdProduct;
  };

  const updProduct = async (product, id) => {
    const updatedProduct = await updateProduct(product, id);
    setProduct((prev) => prev.map((e) => (e.id === Number(id) ? updatedProduct : e)));
    return updatedProduct;
  };

  const deletedProduct = async (id) => {
    try {
      const delProduct = await deleteProduct(id);
      setProduct((prev) => prev.filter((item) => item.id !== id));
      return delProduct;
    } catch (err) {
      setError(err.message || "Failed to delete product");
      throw err;
    }
  };
  return { product, error, isLoading, createdProduct, updProduct, deletedProduct };
};

export default useProducts;
