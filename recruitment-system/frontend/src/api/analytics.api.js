import api from './axios';

export const getAnalyticsReport = () => api.get('/api/analytics/report');

export const exportJobCSV = async (jobId, jobTitle) => {
  const response = await api.get(`/api/analytics/export/${jobId}`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  const date = new Date().toISOString().split('T')[0];
  const safe = (jobTitle || jobId).replace(/[^a-zA-Z0-9_-]/g, '_');
  link.setAttribute('download', `applicants-${safe}-${date}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const compareApplicants = (ids) =>
  api.get(`/api/applicants/compare?ids=${ids.join(',')}`);
