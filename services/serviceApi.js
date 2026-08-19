import api from '../api/api';

export const getServices = async () => {
  const response = await api.get('/services');
  return response.data;
};

export const getServiceById = async (id) => {
  const response = await api.get(`/services/${id}`);
  return response.data;
};

export const addService = async (name, price) => {
  const response = await api.post('/services', { name, price });
  return response.data;
};

export const updateService = async (id, name, price) => {
  const response = await api.put(`/services/${id}`, { name, price });
  return response.data;
};

export const deleteService = async (id) => {
  const response = await api.delete(`/services/${id}`);
  return response.data;
};
