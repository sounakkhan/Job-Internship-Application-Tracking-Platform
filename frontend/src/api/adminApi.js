import axiosClient from './axiosClient';

export async function getAdminStats() {
  const { data } = await axiosClient.get('/admin/stats');
  return data;
}

export async function getAllUsers() {
  const { data } = await axiosClient.get('/admin/users');
  return data;
}

export async function deleteUserByAdmin(userId) {
  const { data } = await axiosClient.delete(`/admin/users/${userId}`);
  return data;
}

export async function getAllJobsAdmin() {
  const { data } = await axiosClient.get('/admin/jobs');
  return data;
}

export async function deleteJobByAdmin(jobId) {
  const { data } = await axiosClient.delete(`/admin/jobs/${jobId}`);
  return data;
}
