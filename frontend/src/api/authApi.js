import axiosClient from './axiosClient';

export async function requestPasswordReset(email) {
  const { data } = await axiosClient.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPassword({ email, otp, newPassword }) {
  const { data } = await axiosClient.post('/auth/reset-password', {
    email,
    otp,
    newPassword,
  });
  return data;
}
