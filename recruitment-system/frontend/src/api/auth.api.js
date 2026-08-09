import client from './axios';

// HR Auth APIs
export const loginHR = async (email, password) => {
  const res = await client.post('/api/auth/login', { email, password });
  return res.data;
};

export const registerHR = async (name, email, password) => {
  const res = await client.post('/api/auth/register', { name, email, password });
  return res.data;
};

export const getMeHR = async () => {
  const res = await client.get('/api/auth/me');
  return res.data;
};

// Candidate Auth APIs
export const loginCandidate = async (email, password) => {
  const res = await client.post('/api/auth/candidate/login', { email, password });
  return res.data;
};

export const registerCandidate = async (name, email, password) => {
  const res = await client.post('/api/auth/candidate/register', { name, email, password });
  return res.data;
};

export const getMeCandidate = async () => {
  const res = await client.get('/api/candidates/me');
  return res.data;
};

export const getCandidateApplications = async () => {
  const res = await client.get('/api/candidates/applications');
  return res.data;
};

export const updateCandidateProfile = async (data) => {
  const res = await client.put('/api/candidates/me', data);
  return res.data;
};
