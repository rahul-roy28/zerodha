import axios from 'axios';
import { store } from '../store';
import { logOut } from '../features/authSlice';

const apiClient = axios.create({
    baseURL: 'http://localhost:5000/api/v1',
    withCredentials: true, // Important for HttpOnly Cookies
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request Interceptor: Attach Token
apiClient.interceptors.request.use(
    (config) => {
        const state = store.getState();
        const token = state.auth.token;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const originalRequest = error.config;

        // If 401 Unauthorized
        if (error.response && error.response.status === 401) {
            // Logic for Refresh Token would go here (call /refresh endpoint)
            // For Phase 7 MVP: Logout user
            store.dispatch(logOut());
        }
        return Promise.reject(error);
    }
);

export default apiClient;
