import axios from "axios";
 
const API_URL = 
  import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV ? "http://localhost:5000" : "");
 
const api = axios.create({
  baseURL: API_URL,
});
 
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers["Content-Type"] = "application/json";
  return config;
});
 
export default api;
