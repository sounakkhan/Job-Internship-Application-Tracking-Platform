import axiosClient from './axiosClient';

export async function withdrawApplication(applicationId) {
  const { data } = await axiosClient.delete(`/applications/${applicationId}`);
  return data;
}
