import client from './axios';

export const getApplicantsList = async (jobId, filters) => {
  const { status, minScore, search, page = 1, limit = 20 } = filters || {};
  const params = { page, limit };
  if (status && status !== 'All') {
    params.status = status.toUpperCase().replace(' ', '_');
  }
  if (minScore) {
    params.minScore = minScore;
  }
  if (search) {
    params.search = search;
  }
  const res = await client.get(`/api/applicants/${jobId}`, { params });
  return res.data;
};

export const getApplicantDetail = async (id) => {
  const res = await client.get(`/api/applicants/detail/${id}`);
  return res.data;
};

export const updateApplicantStatus = async (id, status) => {
  const res = await client.patch(`/api/applicants/${id}/status`, { status });
  return res.data;
};

export const addApplicantNote = async (id, content) => {
  const res = await client.post(`/api/applicants/${id}/notes`, { content });
  return res.data;
};

export const getHRStats = async () => {
  const res = await client.get('/api/hr/stats');
  return res.data;
};
