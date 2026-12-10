import { getProducts, getInventoryStats, createProduct, updateProduct, deleteProduct } from "../services/productService";
import { useEffect, useState } from "react";

const useProducts = (token) => {
  const [product, setProduct] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setLoading] = useState(true);

  const refreshStats = async () => {
    try {
      const statsData = await getInventoryStats();
      setStats(statsData.stats);
    } catch (statsError) {
      console.error("Failed to refresh inventory stats", statsError);
    }
  };

  const refreshProducts = async () => {
    try {
      const data = await getProducts();
      setProduct(data.products);
      await refreshStats();
    } catch (err) {
      setError(err.message || "An error occurred while refreshing products");
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProducts();
        setProduct(data.products);

        try {
          const statsData = await getInventoryStats();
          setStats(statsData.stats);
        } catch (statsError) {
          console.error("Failed to load inventory stats", statsError);
          setStats(null);
        }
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
    await refreshStats();
    return createdProduct;
  };

  const updProduct = async (product, id) => {
    const updatedProduct = await updateProduct(product, id);
    setProduct((prev) => prev.map((e) => (e.id === Number(id) ? updatedProduct : e)));
    await refreshStats();
    return updatedProduct;
  };

  const deletedProduct = async (id) => {
    try {
      const delProduct = await deleteProduct(id);
      setProduct((prev) => prev.filter((item) => item.id !== id));
      await refreshStats();
      return delProduct;
    } catch (err) {
      setError(err.message || "Failed to delete product");
      throw err;
    }
  };
  return { product, stats, error, isLoading, createdProduct, updProduct, deletedProduct, refreshProducts };
};

export default useProducts;
