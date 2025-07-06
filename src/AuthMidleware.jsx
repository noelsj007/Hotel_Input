import axios from "axios";
import { handleLogout } from "./Helper";

// Configure base URL - you should set this to your actual API endpoint
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://your-api-endpoint.com/api/";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export const setupInterceptors = (navigate) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        handleLogout(navigate);
      }
      return Promise.reject(error);
    },
  );
};

export default axiosInstance;
