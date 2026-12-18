import axiosClient from './axiosClient';

export const dashboardApi = {
  getSummary: async () => {
    const { data } = await axiosClient.get('/dashboard/summary');
    return data;
  },
  getAnalytics: async () => {
    const { data } = await axiosClient.get('/dashboard/analytics');
    return data;
  },
};
