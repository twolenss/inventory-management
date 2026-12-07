const BASE_URL = "/api/products";
function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}
async function handleResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }
  if (response.status === 204) return null;

  return data;
}

export async function getProducts(categoryId) {
  const params = new URLSearchParams({
    sort: "id",
    order: "desc",
    limit: "100",
  });

  if (categoryId) {
    params.set("categoryId", categoryId);
  }

  const response = await fetch(`${BASE_URL}?${params}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function getSingleProduct(id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}
export async function createProduct(product) {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(product),
  });
  return handleResponse(response);
}
export async function updateProduct(product, id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(product),
  });
  return handleResponse(response);
}

export async function deleteProduct(id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}
