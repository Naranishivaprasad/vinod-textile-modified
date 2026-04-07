import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("vt_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle token expiry globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("vt_token");
      localStorage.removeItem("vt_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
};

// ─── Products ────────────────────────────────────────────────────────────────
export const productAPI = {
  getAll: (params) => API.get("/products", { params }),
  getOne: (id) => API.get(`/products/${id}`),
  create: (data) => API.post("/admin/products", data),
  update: (id, data) => API.put(`/admin/products/${id}`, data),
  delete: (id) => API.delete(`/admin/products/${id}`),
};

// ─── Orders ─────────────────────────────────────────────────────────────────
export const orderAPI = {
  create: (data) => API.post("/orders", data),
  createCustom: (data) => API.post("/orders/custom", data),
  getUserOrders: () => API.get("/orders/user"),
  getAll: (params) => API.get("/admin/orders", { params }),
  updateStatus: (id, data) => API.put(`/admin/orders/${id}/status`, data),
  delete: (id) => API.delete(`/admin/orders/${id}`),
};

// ─── User ────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile: () => API.get("/user/profile"),
  updateProfile: (data) => API.put("/user/profile", data),
  getFavorites: () => API.get("/user/favorites"),
  addFavorite: (id) => API.post(`/user/favorites/${id}`),
  removeFavorite: (id) => API.delete(`/user/favorites/${id}`),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => API.get("/admin/dashboard"),
  getUsers: () => API.get("/admin/users"),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
};

// ─── Upload ──────────────────────────────────────────────────────────────────
export const uploadAPI = {
  image: (formData) =>
    API.post("/upload/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  audio: (formData) =>
    API.post("/upload/audio", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export default API;
