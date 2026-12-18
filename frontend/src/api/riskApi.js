import axiosClient from './axiosClient';

export const riskApi = {
  getAll: async () => {
    const { data } = await axiosClient.get('/risks');
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosClient.post('/risks', payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosClient.delete(`/risks/${id}`);
    return data;
  },
};
