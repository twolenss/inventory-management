import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import CategoryDetails from "./pages/CategoryDetails";
import ProductsDetails from "./pages/ProductDetails";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import AddCategory from "./pages/AddCategory";
import EditCategory from "./pages/EditCategory";
import useProducts from "./hooks/useProducts";
import Layout from "./layout/Layout";
import ProtectedRoute from "../src/components/ProtectedRoutes";
import AdminRoutes from "../src/components/AdminRoutes";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const { product, stats, error, isLoading, updProduct, createdProduct, deletedProduct, refreshProducts } = useProducts(token);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {" "}
          <Route index element={<Dashboard product={product} stats={stats} />} />
          <Route path="products">
            <Route index element={<Products product={product} error={error} isLoading={isLoading} deletedProduct={deletedProduct} />} />
            <Route path=":id" element={<ProductsDetails onInventoryChange={refreshProducts} />} />
            <Route
              path="add"
              element={
                <AdminRoutes>
                  <AddProduct createdProduct={createdProduct} />
                </AdminRoutes>
              }
            />
            <Route
              path=":id/edit"
              element={
                <AdminRoutes>
                  <EditProduct updProduct={updProduct} />
                </AdminRoutes>
              }
            />
          </Route>
          <Route path="categories">
            <Route index element={<Categories product={product} />} />
            <Route path=":id" element={<CategoryDetails />} />
            <Route
              path="add"
              element={
                <AdminRoutes>
                  <AddCategory />
                </AdminRoutes>
              }
            />
            <Route
              path=":id/edit"
              element={
                <AdminRoutes>
                  <EditCategory />
                </AdminRoutes>
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
