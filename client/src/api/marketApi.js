import apiClient from './axios';

export const getWatchlists = async () => {
    const response = await apiClient.get('/watchlists');
    return response.data;
};

export const addToWatchlist = async (watchlistId, instrumentId) => {
    const response = await apiClient.post(`/watchlists/${watchlistId}/add`, { instrumentId });
    return response.data;
};

export const removeFromWatchlist = async (watchlistId, instrumentId) => {
    const response = await apiClient.delete(`/watchlists/${watchlistId}/remove/${instrumentId}`);
    return response.data;
};

export const getAllInstruments = async () => {
    const response = await apiClient.get('/instruments');
    return response.data;
};
