import api from './api';

async function download(path, filename) {
  const response = await api.get(path, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export const reportService = {
  downloadUsers: () => download('/reports/users', 'users-report.csv'),
  downloadCourses: () => download('/reports/courses', 'courses-report.csv'),
  downloadEnrollments: () => download('/reports/enrollments', 'enrollments-report.csv'),
};
