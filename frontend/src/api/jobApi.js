import axiosClient from './axiosClient';

export async function deleteJob(jobId) {
  const { data } = await axiosClient.delete(`/jobs/${jobId}`);
  return data;
}
