import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { requestPasswordReset, resetPassword } from '../api/authApi';
import { LoginCard } from '../components/login/LoginCard';
import { HeroPanel } from '../components/login/HeroPanel';
import { Logo } from '../components/login/Logo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetStep, setResetStep] = useState(0);
  const [demoOtp, setDemoOtp] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const otpInputRefs = useRef([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateOtpDigit = (index, value) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) {
      const nextOtp = otp.split('');
      nextOtp[index] = '';
      setOtp(nextOtp.join('').slice(0, 6));
      return;
    }

    const nextOtp = otp.padEnd(6, ' ').split('');
    nextOtp[index] = digits.at(-1);
    setOtp(nextOtp.join('').replace(/\s/g, '').slice(0, 6));
    if (index < 5) otpInputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      event.preventDefault();
      const nextOtp = otp.split('');
      nextOtp[index - 1] = '';
      setOtp(nextOtp.join('').replace(/\s/g, '').slice(0, 6));
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    setOtp(digits);
    otpInputRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'Student') navigate('/student/dashboard');
      else if (user.role === 'Recruiter') navigate('/recruiter/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      setSuccessMessage('');
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const startPasswordReset = () => {
    setResetEmail(email);
    setResetStep(1);
    setShowPassword(false);
    setShowNewPassword(false);
    setError('');
    setSuccessMessage('');
    setDemoOtp('');
  };

  const handleRequestReset = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setResetLoading(true);
    try {
      const data = await requestPasswordReset(resetEmail.trim());
      setDemoOtp(data.demoOtp ? String(data.demoOtp) : '');
      setSuccessMessage(data.message || 'Reset instructions are ready. Enter the OTP to continue.');
      setResetStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not request a password reset.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setResetLoading(true);
    try {
      const data = await resetPassword({
        email: resetEmail.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setEmail(resetEmail.trim());
      setPassword('');
      setOtp('');
      setNewPassword('');
      setShowPassword(false);
      setShowNewPassword(false);
      setResetStep(0);
      setDemoOtp('');
      setSuccessMessage(data.message || 'Password reset successfully. You can now sign in.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset your password.');
    } finally {
      setResetLoading(false);
    }
  };

  const backToLogin = () => {
    setEmail(resetEmail);
    setPassword('');
    setOtp('');
    setNewPassword('');
    setShowPassword(false);
    setShowNewPassword(false);
    setResetStep(0);
    setDemoOtp('');
    setError('');
    setSuccessMessage('');
  };

  const title = resetStep === 1
    ? 'Forgot your password?'
    : resetStep === 2
      ? 'Reset your password'
      : 'Welcome back';

  const subtitle = resetStep === 1
    ? 'Enter your account email and we will generate a reset OTP.'
    : resetStep === 2
      ? `Enter the 6-digit OTP for ${resetEmail}.`
      : 'Sign in to your SkillSync workspace';

  return (
    <main className="skillsync-auth relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[#090d19] text-slate-100">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(79,70,229,0.18),transparent_28%),radial-gradient(circle_at_85%_80%,rgba(139,92,246,0.14),transparent_30%)]" />
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1440px] items-center gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(380px,0.82fr)_minmax(0,1.18fr)] lg:px-12">
        <div className="relative z-10 flex justify-center">
          <div className="absolute top-0 left-1/2 hidden -translate-x-1/2 -translate-y-14 lg:block">
            <Logo />
          </div>
          <LoginCard
            title={title}
            subtitle={subtitle}
            resetStep={resetStep}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            handleSubmit={handleSubmit}
            startPasswordReset={startPasswordReset}
            loading={loading}
            resetEmail={resetEmail}
            setResetEmail={setResetEmail}
            handleRequestReset={handleRequestReset}
            resetLoading={resetLoading}
            backToLogin={backToLogin}
            otp={otp}
            otpInputRefs={otpInputRefs}
            updateOtpDigit={updateOtpDigit}
            handleOtpKeyDown={handleOtpKeyDown}
            handleOtpPaste={handleOtpPaste}
            newPassword={newPassword}
            setNewPassword={setNewPassword}
            showNewPassword={showNewPassword}
            setShowNewPassword={setShowNewPassword}
            handleResetPassword={handleResetPassword}
            demoOtp={demoOtp}
            successMessage={successMessage}
            error={error}
          />
        </div>
        <HeroPanel />
      </div>
    </main>
  );
}
