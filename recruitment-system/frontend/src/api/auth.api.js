import client from './axios';

export const loginHR = async (email, password) => {
  const res = await client.post('/api/auth/login', { email, password });
  return res.data;
};

export const getMeHR = async () => {
  const res = await client.get('/api/auth/me');
  return res.data;
};
