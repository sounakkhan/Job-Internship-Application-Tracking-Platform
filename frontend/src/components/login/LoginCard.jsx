import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FloatingInput } from './FloatingInput';
import { Logo } from './Logo';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function LoginCard({
  title,
  subtitle,
  resetStep,
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  handleSubmit,
  startPasswordReset,
  loading,
  resetEmail,
  setResetEmail,
  handleRequestReset,
  resetLoading,
  backToLogin,
  otp,
  otpInputRefs,
  updateOtpDigit,
  handleOtpKeyDown,
  handleOtpPaste,
  newPassword,
  setNewPassword,
  showNewPassword,
  setShowNewPassword,
  handleResetPassword,
  demoOtp,
  successMessage,
  error,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-md"
    >
      <div aria-hidden="true" className="absolute -inset-px rounded-3xl bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-indigo-950/40 backdrop-blur-2xl sm:p-10">
        <div aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
        <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-7">
          <motion.div variants={item} className="flex flex-col gap-3">
            <Logo className="lg:hidden" />
            <h1 className="text-3xl font-semibold tracking-tight text-balance text-slate-50">{title}</h1>
            <p className="text-sm leading-relaxed text-slate-400">{subtitle}</p>
          </motion.div>

          {successMessage && <motion.div variants={item} role="status" className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{successMessage}</motion.div>}
          {error && <motion.div variants={item} role="alert" className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</motion.div>}
          {resetStep === 2 && demoOtp && (
            <motion.p variants={item} className="rounded-xl border border-violet-400/25 bg-violet-400/10 px-3.5 py-2.5 text-xs font-medium text-violet-200">
              Demo OTP: <span className="font-bold tracking-wider">{demoOtp}</span>
            </motion.p>
          )}

          {resetStep === 0 && (
            <>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <motion.div variants={item}>
                  <FloatingInput id="login-email" label="Email address" type="email" name="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} icon={<Mail className="size-4" aria-hidden="true" />} />
                </motion.div>
                <motion.div variants={item}>
                  <FloatingInput
                    id="login-password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    icon={<Lock className="size-4" aria-hidden="true" />}
                    trailing={
                      <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="rounded-md p-1 text-slate-400 transition-colors hover:text-slate-100">
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    }
                  />
                </motion.div>
                <motion.div variants={item} className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Secure SkillSync access</span>
                  <button type="button" onClick={startPasswordReset} className="font-medium text-violet-300 transition-colors hover:text-white">
                    Forgot password?
                  </button>
                </motion.div>
                <motion.div variants={item} className="pt-2">
                  <motion.button type="submit" disabled={loading} whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }} className="auth-primary-button group relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-600 bg-[length:200%_100%] text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 disabled:opacity-60">
                    <span className="relative">{loading ? 'Signing in...' : 'Sign in'}</span>
                    <ArrowRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              </form>
              <motion.p variants={item} className="text-center text-sm text-slate-400">
                {"Don't have an account? "}
                <Link to="/register" className="font-medium text-slate-100 underline-offset-4 hover:text-violet-300 hover:underline">Create one</Link>
              </motion.p>
            </>
          )}

          {resetStep === 1 && (
            <form onSubmit={handleRequestReset} className="flex flex-col gap-4">
              <FloatingInput id="reset-email" label="Email address" type="email" name="email" autoComplete="email" required value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} icon={<Mail className="size-4" aria-hidden="true" />} />
              <motion.button type="submit" disabled={resetLoading} whileTap={{ scale: 0.98 }} className="auth-primary-button h-13 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-600 text-sm font-semibold text-white disabled:opacity-60">
                {resetLoading ? 'Sending...' : 'Send Reset OTP'}
              </motion.button>
              <button type="button" onClick={backToLogin} className="text-sm font-semibold text-violet-300 hover:text-white">Back to Login</button>
            </form>
          )}

          {resetStep === 2 && (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300" htmlFor="reset-otp">6-digit OTP</label>
                <div id="reset-otp" className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      ref={(element) => { otpInputRefs.current[index] = element; }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      aria-label={`OTP digit ${index + 1}`}
                      maxLength={1}
                      required
                      className="h-12 min-w-0 rounded-xl border border-white/10 bg-slate-950/60 text-center text-lg font-bold text-slate-100 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
                      value={otp[index] || ''}
                      onChange={(event) => updateOtpDigit(index, event.target.value)}
                      onKeyDown={(event) => handleOtpKeyDown(index, event)}
                    />
                  ))}
                </div>
              </div>
              <FloatingInput
                id="new-password"
                label="New password"
                type={showNewPassword ? 'text' : 'password'}
                minLength={8}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                icon={<Lock className="size-4" aria-hidden="true" />}
                trailing={
                  <button type="button" onClick={() => setShowNewPassword((value) => !value)} aria-label={showNewPassword ? 'Hide new password' : 'Show new password'} className="rounded-md p-1 text-slate-400 hover:text-slate-100">
                    {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
              />
              <motion.button type="submit" disabled={resetLoading || otp.length !== 6} whileTap={{ scale: 0.98 }} className="auth-primary-button h-13 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-600 text-sm font-semibold text-white disabled:opacity-60">
                {resetLoading ? 'Resetting...' : 'Reset Password'}
              </motion.button>
              <button type="button" onClick={backToLogin} className="text-sm font-semibold text-violet-300 hover:text-white">Back to Login</button>
            </form>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
