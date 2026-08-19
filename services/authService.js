import api from '../api/api';

export const login = async (phone, password) => {
  const response = await api.post('/auth', { phone, password });
  return response.data;
};
