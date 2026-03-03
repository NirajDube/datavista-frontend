import axios from 'axios';

/*
    Base configuration for API client
    This endpoint can be swithed to the mock server or real backend as needed
    For mock server: localhost:3000/api/v1
    For real backend: localhost:8888/api/v1
*/

const apiClient = axios.create({
  baseURL: 'http://localhost:8089/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;