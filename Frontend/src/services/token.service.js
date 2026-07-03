import api from './api';

export const tokenService = {
  getDailyTokens: async () => {
    const response = await api.get('/tokens/daily');
    return response.data.data;
  },
  
  updateStatus: async (tokenId, status) => {
    const response = await api.put(`/tokens/${tokenId}/status`, { status });
    return response.data.data;
  }
};
