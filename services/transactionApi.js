import api from '../api/api';

export const getTransactions = async () => {
  const response = await api.get('/transactions');
  return response.data;
};

export const getTransactionById = async (id) => {
  const response = await api.get(`/transactions/${id}`);
  return response.data;
};

export const addTransaction = async (customerId, services) => {
  const response = await api.post('/transactions', {
    customerId: customerId,
    Services: services,
  });

  return response.data;
};

export const deleteTransaction = async (id) => {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
};