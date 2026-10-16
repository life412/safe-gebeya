import axios from 'axios';
import { getSession } from 'next-auth/react';

// Centralized API client pointing to the Go backend
export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token dynamically (Client-side mainly)
apiClient.interceptors.request.use(async (config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  // Only attempt to get session if we are in the browser
  if (typeof window !== 'undefined') {
    const session = await getSession();
    // @ts-ignore - session.accessToken injected via next-auth callbacks
    if (session?.accessToken) {
      // @ts-ignore
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
  }
  return config;
});

// Response interceptor for generic error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error("Unauthorized: Session may have expired.");
    }
    return Promise.reject(error);
  }
);
