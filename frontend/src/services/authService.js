import api from './api';

export const authService = {
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore - client will clear token anyway
    }
  },
};
