import axiosClient from './axiosClient';

export const incidentApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosClient.get('/incidents', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await axiosClient.get(`/incidents/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosClient.post('/incidents', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosClient.put(`/incidents/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosClient.delete(`/incidents/${id}`);
    return data;
  },
};
