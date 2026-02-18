import axios from 'axios';

/**
 * Axios client configured as a constant instance.
 * Base URL: http://localhost:8888/api/v1
 */
const apiClient = axios.create({
  baseURL: 'http://localhost:8888/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Perform actions before request is sent (e.g., attach auth tokens)
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors (e.g., redirect to login on 401)
    return Promise.reject(error);
  }
);

export default apiClient;