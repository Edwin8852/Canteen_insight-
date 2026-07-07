import api from './api';

export const getMyOrders = async () => {
  const response = await api.get('/customer/my-orders');
  return response.data.data.orders;
};

export const getCustomers = async () => {
  const response = await api.get('/customer');
  return response.data.data.customers;
};

export const createCustomer = async (customerData) => {
  const response = await api.post('/customer', customerData);
  return response.data.data.customer;
};
