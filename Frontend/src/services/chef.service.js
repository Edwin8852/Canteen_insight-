import api from './api';

export const getKitchenQueue = async () => {
  const response = await api.get('/chef/queue');
  return response.data.data.queue;
};

export const getChefs = async () => {
  const response = await api.get('/chef');
  return response.data.data.chefs;
};

export const createChef = async (chefData) => {
  const response = await api.post('/chef', chefData);
  return response.data.data.chef;
};
