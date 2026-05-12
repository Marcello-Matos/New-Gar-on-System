const API_BASE_URL = 'http://localhost:8088/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Erro HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  listCategories: () => request('/categories'),
  listProducts: () => request('/products'),
  listPublicProducts: () => request('/products/public'),
  createProduct: (product) => request('/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id, product) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  duplicateProduct: (id) => request(`/products/${id}/duplicate`, { method: 'POST' }),
  toggleProduct: (id) => request(`/products/${id}/toggle-active`, { method: 'PATCH' }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  createOrder: (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) }),
};
