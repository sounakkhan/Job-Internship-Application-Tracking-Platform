import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, GraduationCap, Building2, Mail, Lock, User, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Register(){
    const[form,setForm]=useState({name: '', email: '', password: '', role: 'Student'});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const{register}=useAuth();
    const navigate=useNavigate();
    const handleSubmit=async(e)=>{
        e.preventDefault();
    setError('');
    setLoading(true);
    try{
        const user = await register(form);
      if (user.role === 'Student') navigate('/student/dashboard');
      else if (user.role === 'Recruiter') navigate('/recruiter/dashboard');
      else navigate('/admin/dashboard');
    }
    catch(err){
        setError(err.response?.data?.message || 'Registration failed');
    } finally {
        setLoading(false);
    }
    };
    return(
   <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-indigo-300" />
          </div>
          <span className="text-xl font-bold tracking-tight">SkillSync</span>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/20">
            Job & Internship Tracker
          </span>
          <h1 className="text-4xl font-bold leading-tight">
            One profile. One resume. Every opportunity tracked.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Stop filling out the same forms repeatedly. Upload your resume once, apply in seconds, and monitor every stage from Shortlisted to Selected.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real-time application status tracking</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Direct recruiter shortlisting & resume review</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Role-based workspace for Students & Recruiters</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          SkillSync Recruitment Workflow Platform
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
            <p className="text-sm text-slate-500 mt-1">Choose your role and get started in seconds.</p>
          </div>

          {error && (
            <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Role Selector Cards */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'Student', label: 'Student', desc: 'Find & track jobs', icon: GraduationCap },
              { value: 'Recruiter', label: 'Recruiter', desc: 'Post & hire talent', icon: Building2 },
            ].map(({ value, label, desc, icon: Icon }) => {
              const active = form.role === value;
              return (
                <button
                  type="button"
                  key={value}
                  onClick={() => setForm({ ...form, role: value })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1.5 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <p className={`text-sm font-semibold ${active ? 'text-indigo-950' : 'text-slate-800'}`}>{label}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Sounak Khan"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="Create a strong password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer"
            >
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-center text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}