import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { ArrowRight, Briefcase, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { requestPasswordReset, resetPassword } from '../api/authApi';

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
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden flex items-center justify-center p-6 bg-gradient-to-br from-sky-100 via-indigo-100/90 to-blue-100/85">
      {/* Subtle Bluish Ambient Glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-300/35 blur-3xl" />

      <div className="relative z-10 w-full max-w-md overflow-hidden bg-gradient-to-b from-white via-[#fafbff] to-[#f1f5ff] rounded-2xl shadow-lg shadow-indigo-200/50 border border-indigo-200/85">
        {/* Top Gradient Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100/90 text-indigo-600 ring-1 ring-indigo-200/80 flex items-center justify-center mx-auto">
              <Briefcase className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>

          {successMessage && (
            <div role="status" className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
              {successMessage}
            </div>
          )}
          {error && (
            <div role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
          {resetStep === 2 && demoOtp && (
            <p className="text-xs font-medium text-indigo-800 bg-indigo-50 border border-indigo-200/80 px-3.5 py-2.5 rounded-xl">
              Demo OTP: <span className="font-bold tracking-wider">{demoOtp}</span>
            </p>
          )}

          {resetStep === 0 && (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="login-email">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-sky-50/45 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="login-password">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={startPasswordReset}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="********"
                      required
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-sky-50/45 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer"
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
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reset-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-sky-50/45 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={resetLoading}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer"
              >
                {resetLoading ? 'Sending...' : 'Send Reset OTP'}
              </button>
              <button
                type="button"
                onClick={backToLogin}
                className="w-full text-sm font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                Back to Login
              </button>
            </form>
          )}

          {resetStep === 2 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="reset-otp">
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
                  className="w-full px-4 py-2.5 text-sm bg-sky-50/45 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all tracking-widest"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="new-password">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    minLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="At least 8 characters, including a number"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-sky-50/45 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={resetLoading || otp.length !== 6}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer"
              >
                {resetLoading ? 'Resetting...' : 'Reset Password'}
              </button>
              <button
                type="button"
                onClick={backToLogin}
                className="w-full text-sm font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                Back to Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}