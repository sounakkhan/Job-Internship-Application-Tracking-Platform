import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { ArrowRight, Briefcase, Lock, Mail } from 'lucide-react';
import PipelineIllustration from '../components/PipelineIllustration';
import { requestPasswordReset, resetPassword } from '../api/authApi';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState(0);
  const [demoOtp, setDemoOtp] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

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
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-center gap-10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/25 rounded-full blur-3xl animate-drift" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-500/25 rounded-full blur-3xl animate-drift [animation-delay:-6s]" />
        <div className="relative z-10 max-w-md mx-auto w-full space-y-8">
          <PipelineIllustration />
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold">Pick up where you left off</h1>
            <p className="text-sm text-slate-300">Your profile, resume and application statuses are waiting.</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-slate-100/80">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-200/80 space-y-6 animate-rise">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>

        {successMessage && (
          <div role="status" className="animate-pop text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
            {successMessage}
          </div>
        )}
        {error && (
          <div role="alert" className="animate-pop text-sm text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}
        {resetStep === 2 && demoOtp && (
          <p className="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-lg">
            Demo OTP: <span className="font-bold tracking-wider">{demoOtp}</span>
          </p>
        )}

        {resetStep === 0 && (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="login-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-slate-700" htmlFor="login-password">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={startPasswordReset}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type="password"
                    placeholder="********"
                    required
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-sm text-center text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
                Create one
              </Link>
            </p>
          </>
        )}

        {resetStep === 1 && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="reset-email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reset-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={resetEmail}
                  onChange={(event) => setResetEmail(event.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={resetLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all"
            >
              {resetLoading ? 'Sending...' : 'Send Reset OTP'}
            </button>
            <button type="button" onClick={backToLogin} className="w-full text-sm font-semibold text-indigo-600 hover:underline">
              Back to Login
            </button>
          </form>
        )}

        {resetStep === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="reset-otp">
                6-digit OTP
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="123456"
                required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all tracking-widest"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="new-password">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="new-password"
                  type="password"
                  minLength={8}
                  required
                  autoComplete="new-password"
                  placeholder="At least 8 characters, including a number"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={resetLoading || otp.length !== 6}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all"
            >
              {resetLoading ? 'Resetting...' : 'Reset Password'}
            </button>
            <button type="button" onClick={backToLogin} className="w-full text-sm font-semibold text-indigo-600 hover:underline">
              Back to Login
            </button>
          </form>
        )}
      </div>
      </div>
    </div>
  );
}
