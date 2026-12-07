import api from './api';

export const enrollmentService = {
  async getAll(params = {}) {
    const { data } = await api.get('/enrollments', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/enrollments', payload);
    return data;
  },
  async updateStatus(id, status) {
    const { data } = await api.put(`/enrollments/${id}`, { status });
    return data;
  },
  async remove(id) {
    await api.delete(`/enrollments/${id}`);
  },
};
