import axiosClient from './axiosClient';

export const activityLogApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosClient.get('/activity-logs', { params });
    return data;
  },
};
