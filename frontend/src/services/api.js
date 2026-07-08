import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh automatically
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 403 (Token Expired) or 401 and we haven't retried yet
    if (error.response && (error.response.status === 403 || error.response.status === 401) && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          console.log('Access token expired. Attempting token refresh...');
          // Use raw axios here to avoid infinite intercept loops
          const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          const { accessToken } = refreshRes.data;

          localStorage.setItem('accessToken', accessToken);
          originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

          // Retry the original request
          return api(originalRequest);
        } catch (refreshError) {
          console.error('Refresh token failed, logging out user...', refreshError);
          // Token refresh failed - log out the user
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          
          // Redirect to login if on client side
          if (typeof window !== 'undefined') {
            window.location.href = '/login?expired=true';
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };
