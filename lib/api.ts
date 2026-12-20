import axios, { AxiosError } from "axios";
import * as SecureStore from "expo-secure-store";

// Change this to your actual backend URL
// For iOS simulator: use localhost
// For Android emulator: use 10.0.2.2
// For physical device: use your computer's local IP address
const API_URL = "http://localhost:4000/api";

/** The device's IANA timezone, e.g. "Africa/Lagos", or undefined if it can't be read. */
export function getTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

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
    const token = await SecureStore.getItemAsync("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Lets the server work out weeks, weekdays and streaks in the user's local time
    const timeZone = getTimeZone();
    if (timeZone) {
      config.headers["X-Timezone"] = timeZone;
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
      await SecureStore.deleteItemAsync("token");
      await SecureStore.deleteItemAsync("user");
    }

    return Promise.reject(error);
  }
);

export default api;
