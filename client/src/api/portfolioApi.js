import apiClient from './axios';

export const getHoldings = async () => {
    const response = await apiClient.get('/portfolio/holdings');
    return response.data;
};

export const getPositions = async () => {
    const response = await apiClient.get('/portfolio/positions');
    return response.data;
};
