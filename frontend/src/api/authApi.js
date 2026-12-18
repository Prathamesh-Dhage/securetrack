import axiosClient from './axiosClient';

export const authApi = {
  login: async (credentials) => {
    const { data } = await axiosClient.post('/auth/login', credentials);
    return data;
  },
  register: async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data;
  },
  getProfile: async () => {
    const { data } = await axiosClient.get('/auth/me');
    return data;
  },
  getAnalysts: async () => {
    const { data } = await axiosClient.get('/auth/analysts');
    return data;
  },
};
