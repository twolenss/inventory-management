const BASE_URL = "/api/categories";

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

  return data;
}

export async function getCategories() {
  const response = await fetch(`${BASE_URL}?sort=name&order=asc&limit=100`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}

export async function getSingleCategory(id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}

export async function createCategory(category) {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(category),
  });

  return handleResponse(response);
}

export async function updateCategory(category, id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(category),
  });

  return handleResponse(response);
}

export async function deleteCategory(id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
}
