import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const sendVerificationCode = (email) => api.post('/auth/send-verification-code', { email });
export const verifyCode = (email, code) => api.post('/auth/verify-code', { email, code });
export const register = (email, password) => api.post('/auth/set-password', { email, password });
export const login = (email, password) => api.post('/auth/login', { email, password });
export const changePassword = (email, oldPassword, newPassword) => api.post('/auth/change-password', { email, oldPassword, newPassword });
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (email, code, newPassword) => api.post('/auth/reset-password', { email, code, newPassword });

export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data);

export const getProducts = () => api.get('/products');
export const getProductsByCategory = (category) => api.get(`/products/category/${category}`);
export const getRecommendations = (itemName) => api.post('/recommendations', { item_name: itemName });

export const getCartAPI = (email) => api.get(`/cart/${email}`);
export const addToCartAPI = (email, product) => api.post('/cart/add', { userEmail: email, product });
export const updateCartAPI = (email, productId, quantity) => api.post('/cart/update', { userEmail: email, productId, quantity });
export const removeFromCartAPI = (email, productId) => api.post('/cart/remove', { userEmail: email, productId });
export const clearCartAPI = (email) => api.post('/cart/clear', { userEmail: email });

export const getUsers = () => api.get('/admin/users');
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

export const getStats = () => api.get('/admin/stats');
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/admin/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const createOrder = (data) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders/myorders');
export const getAllOrders = () => api.get('/orders');
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });

export default api;
