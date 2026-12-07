import api from './api';

export const courseService = {
  async getAll() {
    const { data } = await api.get('/courses');
    return data;
  },

  async getByUserId(userId) {
    const { data } = await api.get(`/users/${userId}/courses`);
    return data;
  },

  async createForUser(userId, payload) {
    const { data } = await api.post(`/users/${userId}/courses`, payload);
    return data;
  },

  async getById(courseId) {
    const { data } = await api.get(`/courses/${courseId}`);
    return data;
  },

  async update(courseId, payload) {
    const { data } = await api.put(`/courses/${courseId}`, payload);
    return data;
  },

  async remove(courseId) {
    await api.delete(`/courses/${courseId}`);
  },
};
