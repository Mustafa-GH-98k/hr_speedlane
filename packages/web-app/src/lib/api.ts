import axios from "axios";
import { API_URL } from "./constants";
import router from "next/router";

export const authApi = axios.create({
  baseURL: API_URL, 
  withCredentials: true, 
});

// promise singleton
let refreshTokenPromise: Promise<any> | null = null;

// Interceptor to handle 401 errors
authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only try refreshing once
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!refreshTokenPromise) {
        refreshTokenPromise = axios.get(`${API_URL}/refresh-token` , {
          withCredentials: true
        }) 
          .finally(() => {
            // IMPORTANT: Reset the promise holder when the refresh is complete.
            refreshTokenPromise = null;
          });
      }

      try {
        // Call refresh token endpoint
        console.log("Refreshing token...");
        await refreshTokenPromise;

        // Retry the original request if successful
        return authApi(originalRequest);
      } catch (refreshError) {
        console.error('Unable to refresh token. Logging out.');

        // Redirect to login 
        window.dispatchEvent(new Event('logout'));
        
        return Promise.reject(refreshError);
      }
    }

    // For any other error just pass it along
    return Promise.reject(error);
  }
);

export const publicApi = axios.create({
    baseURL: API_URL,
  });

