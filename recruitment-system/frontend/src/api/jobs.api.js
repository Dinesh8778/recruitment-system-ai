import client from './axios';

export const getJobs = async (status) => {
  const params = {};
  if (status && status !== 'All') {
    params.status = status.toUpperCase();
  }
  const res = await client.get('/api/jobs', { params });
  return res.data;
};

export const getJobDetail = async (id) => {
  const res = await client.get(`/api/jobs/${id}`);
  return res.data;
};

export const createJob = async (jobData) => {
  const res = await client.post('/api/jobs', jobData);
  return res.data;
};

export const updateJobStatus = async (id, status) => {
  const res = await client.patch(`/api/jobs/${id}/status`, { status });
  return res.data;
};
