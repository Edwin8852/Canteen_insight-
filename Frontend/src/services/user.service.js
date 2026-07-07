import api from './api';

export const getAllUsers = async () => {
  const response = await api.get('/auth/users');
  return response.data.data.users;
};

// Reuse auth register for creating users from admin dashboard
export const createUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data.data.user;
};
