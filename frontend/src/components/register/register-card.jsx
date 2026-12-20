import { motion } from 'framer-motion';
import { ArrowRight, Building2, Eye, EyeOff, GraduationCap, LoaderCircle, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function FloatingField({ id, label, icon, trailing, className = '', ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="group relative">
      <div className={`pointer-events-none absolute -inset-px rounded-xl bg-gradient-to-r from-indigo-500 via-violet-400 to-cyan-400 blur-sm transition-opacity ${focused ? 'opacity-70' : 'opacity-0'}`} />
      <div className={`relative flex h-14 items-center gap-3 rounded-xl border px-4 backdrop-blur-md transition-colors ${focused ? 'border-violet-400/70 bg-slate-950/90' : 'border-white/10 bg-slate-950/60 group-hover:border-white/25'}`}>
        <span className={focused ? 'text-violet-300' : 'text-slate-400'}>{icon}</span>
        <div className="relative flex-1">
          <input id={id} placeholder=" " onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} className={`peer h-14 w-full bg-transparent pt-5 pb-1 text-sm text-slate-100 outline-none placeholder:text-transparent ${className}`} {...props} />
          <label htmlFor={id} className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-sm text-slate-400 transition-all peer-focus:top-4 peer-focus:text-xs peer-focus:text-violet-300 peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:text-xs">{label}</label>
        </div>
        {trailing}
      </div>
    </div>
  );
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } };

export function RegisterCard({ form, setForm, setRole, error, loading, handleSubmit }) {
  const [showPassword, setShowPassword] = useState(false);

  const chooseRole = (role) => {
    setForm({ ...form, role });
    setRole(role.toLowerCase());
  };

  return (
    <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative w-full max-w-md">
      <div aria-hidden="true" className="absolute -inset-px rounded-3xl bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-indigo-950/40 backdrop-blur-2xl sm:p-10">
        <div aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
        <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-7">
          <motion.div variants={item} className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Create your account</h1>
            <p className="text-sm leading-relaxed text-slate-400">Choose your role and get started in seconds.</p>
          </motion.div>
          {error && <motion.div variants={item} role="alert" className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</motion.div>}
          <motion.div variants={item} className="grid grid-cols-2 gap-3">
            {[
              { value: 'Student', label: 'Student', desc: 'Find & track jobs', icon: GraduationCap },
              { value: 'Recruiter', label: 'Recruiter', desc: 'Post & hire talent', icon: Building2 },
            ].map(({ value, label, desc, icon: Icon }) => {
              const active = form.role === value;
              return (
                <button type="button" key={value} onClick={() => chooseRole(value)} className={`rounded-xl border p-3.5 text-left transition-all ${active ? 'border-violet-400/60 bg-violet-400/15 ring-2 ring-violet-400/20' : 'border-white/10 bg-slate-950/40 hover:border-white/25'}`}>
                  <Icon className={`mb-1.5 size-5 ${active ? 'text-violet-300' : 'text-slate-400'}`} />
                  <p className={`text-sm font-semibold ${active ? 'text-slate-100' : 'text-slate-300'}`}>{label}</p>
                  <p className="text-xs text-slate-400">{desc}</p>
                </button>
              );
            })}
          </motion.div>
          <motion.form variants={item} onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FloatingField id="register-name" label="Full name" name="name" autoComplete="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} icon={<User className="size-4" />} />
            <FloatingField id="register-email" label="Email address" type="email" name="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} icon={<Mail className="size-4" />} />
            <FloatingField id="register-password" label="Password" type={showPassword ? 'text' : 'password'} name="password" autoComplete="new-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} icon={<Lock className="size-4" />} trailing={<button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="rounded-md p-1 text-slate-400 hover:text-slate-100">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>} />
            <motion.button type="submit" disabled={loading} whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }} className="auth-primary-button relative flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 disabled:opacity-60">
              {loading ? <LoaderCircle className="size-4 animate-spin" /> : null}
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              {!loading && <ArrowRight className="size-4" />}
            </motion.button>
          </motion.form>
          <motion.p variants={item} className="text-center text-sm text-slate-400">
            Already have an account?{' '}<Link to="/login" className="font-medium text-slate-100 underline-offset-4 hover:text-violet-300 hover:underline">Sign in</Link>
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  );
}
