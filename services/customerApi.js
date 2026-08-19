import api from '../api/api';

export const getCustomers = async () => {
  const response = await api.get('/customers');
  return response.data;
};

export const addCustomer = async (name, phone) => {
  const response = await api.post('/customers', { name, phone });
  return response.data;
};

export const getCustomerDetail = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};

export const updateCustomer = async (id, name, phone) => {
  const response = await api.put(`/customers/${id}`, { name, phone });
  return response.data;
};

export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};