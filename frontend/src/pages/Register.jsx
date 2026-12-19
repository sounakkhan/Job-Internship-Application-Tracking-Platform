import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  GraduationCap,
  Building2,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Student" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      if (user.role === "Student") navigate("/student/dashboard");
      else if (user.role === "Recruiter") navigate("/recruiter/dashboard");
      else navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const initials = form.name?.trim()
    ? form.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("")
    : "SK";

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left Animated Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#0b1026] via-[#1b1648] to-[#0b1026] text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/25 rounded-full blur-3xl animate-drift" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-500/25 rounded-full blur-3xl animate-drift [animation-delay:-6s]" />
        <div className="absolute top-1/3 right-1/4 w-56 h-56 bg-sky-400/15 rounded-full blur-3xl animate-morph" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-indigo-300" />
          </div>
          <span className="text-xl font-bold tracking-tight">SkillSync</span>
        </div>

        {/* Center Orbiting Skill Constellation */}
        <div className="group relative z-10 my-auto py-8 flex items-center justify-center">
          <div className="relative w-72 h-72 flex items-center justify-center">
            {/* Outer Dashed Orbit */}
            <div className="animate-orbit absolute inset-0 rounded-full border border-dashed border-indigo-400/35">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-indigo-200 border border-indigo-400/30">
                React
              </span>
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-emerald-200 border border-emerald-400/30">
                MongoDB
              </span>
            </div>

            {/* Inner Orbit */}
            <div className="animate-orbit-reverse absolute inset-10 rounded-full border border-violet-400/30">
              <span className="absolute top-1/2 -left-5 -translate-y-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-violet-200 border border-violet-400/30">
                Node.js
              </span>
              <span className="absolute top-1/2 -right-5 -translate-y-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-sky-200 border border-sky-400/30">
                Docker
              </span>
            </div>

            {/* Center Role Hub */}
            <div className="relative z-10 w-28 h-28 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl flex flex-col items-center justify-center text-center px-2">
              <span className="text-2xl font-bold tracking-tight text-white">{initials}</span>
              <span className="text-[11px] font-medium text-indigo-200 mt-0.5">
                {form.role === "Recruiter" ? "Hiring Hub" : "Skill Match"}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copy */}
        <div className="relative z-10 space-y-2 max-w-md">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/20">
            {form.role} Onboarding
          </span>
          <h1 className="text-3xl font-bold leading-tight">
            One profile. One resume. Every opportunity tracked.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            {form.role === "Recruiter"
              ? "Publish roles, review resumes, and move candidates through every stage."
              : "Upload your resume once, apply in seconds, and track every stage from Applied to Selected."}
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-200/80 space-y-6 animate-rise">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
            <p className="text-sm text-slate-500 mt-1">
              Choose your role and get started in seconds.
            </p>
          </div>

          {error && (
            <div className="animate-pop text-sm text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Role Selector Cards */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "Student", label: "Student", desc: "Find & track jobs", icon: GraduationCap },
              { value: "Recruiter", label: "Recruiter", desc: "Post & hire talent", icon: Building2 },
            ].map(({ value, label, desc, icon: Icon }) => {
              const active = form.role === value;
              return (
                <button
                  type="button"
                  key={value}
                  onClick={() => setForm({ ...form, role: value })}
                  className={`p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                    active
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-1.5 transition-transform duration-300 ${
                      active ? "text-indigo-600 scale-125" : "text-slate-400"
                    }`}
                  />
                  <p className={`text-sm font-semibold ${active ? "text-indigo-950" : "text-slate-800"}`}>
                    {label}
                  </p>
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
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all cursor-pointer"
            >
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-center text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}