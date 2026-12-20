import axios, { AxiosError } from "axios";
import { storage } from "@/lib/storage"

// Set EXPO_PUBLIC_API_URL (e.g. in .env.local) to point the app at your backend.
// iOS simulator: http://localhost:4000/api
// Android emulator: http://10.0.2.2:4000/api
// Physical device: http://<your computer's local IP>:4000/api
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000/api";

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - attach token automatically
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message: string }>) => {
    // Handle 401 Unauthorized - clear token and redirect to login
    if (error.response?.status === 401) {
      await storage.deleteItem("token");
      await storage.deleteItem("user");
    }

    return Promise.reject(error);
  }
);

export default api;
