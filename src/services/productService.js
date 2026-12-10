import { getAuthHeaders, handleResponse } from "./apiClient";

const BASE_URL = "/api/products";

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

export async function getInventoryStats() {
  const response = await fetch(`${BASE_URL}/stats`, {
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
export async function getProductTransactions(id) {
  const response = await fetch(`${BASE_URL}/${id}/transactions`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createProductTransaction(id, transaction) {
  const response = await fetch(`${BASE_URL}/${id}/transactions`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(transaction),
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
