import apiClient from './axios';

export const getOrders = async () => {
    const response = await apiClient.get('/orders');
    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await apiClient.put(`/orders/${orderId}/cancel`);
    return response.data;
};

export const placeOrder = async (orderData) => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
};
