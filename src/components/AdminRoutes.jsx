import { Navigate } from "react-router-dom";

function AdminRoutes({ children }) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user?.role !== "admin") {
    return <Navigate to="/products" replace />;
  }

  return children;
}

export default AdminRoutes;