import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Briefcase,
  MapPin,
  Layers,
  ArrowUpRight,
  IndianRupee,
  CheckCircle2,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function JobBoard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [filters, setFilters] = useState({ title: '', skills: '', location: '', category: '' });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchJobs = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(activeFilters).filter(([, val]) => val.trim())
      );
      const { data } = await axiosClient.get('/jobs', { params });
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobs = async () => {
    if (user?.role !== 'Student') {
      setAppliedJobIds([]);
      return;
    }
    try {
      const { data } = await axiosClient.get('/applications/my');
      const ids = (Array.isArray(data) ? data : [])
        .map((app) => (typeof app.job === 'object' ? app.job?._id : app.job))
        .filter(Boolean);
      setAppliedJobIds(ids);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchAppliedJobs();
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(filters);
  };

  const handleReset = () => {
    const empty = { title: '', skills: '', location: '', category: '' };
    setFilters(empty);
    fetchJobs(empty);
  };

  const handleApply = async (jobId) => {
    setFeedback({ type: '', text: '' });
    setApplyingJobId(jobId);
    try {
      await axiosClient.post('/applications', { jobId });
      setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
      navigate('/student/dashboard');
    } catch (err) {
      const message = err.response?.data?.message || 'Could not apply. Make sure your resume is uploaded.';
      if (message.toLowerCase().includes('already applied')) {
        setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
      }
      setFeedback({
        type: 'error',
        text: message,
      });
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7ff] via-[#f7fbff] to-[#fdf8f0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Explore Jobs & Internships
            </h1>
            <p className="text-sm text-slate-500">
              Filter roles by title, tech stack, location, or category and apply in one click.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold bg-gradient-to-r from-indigo-50 to-sky-50 text-indigo-700 border border-indigo-200/80 px-3.5 py-1.5 rounded-full shadow-2xs">
            <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
            {jobs.length} {jobs.length === 1 ? 'Opportunity' : 'Opportunities'}
          </span>
        </div>

        {feedback.text && (
          <div
            className={`px-4 py-3 rounded-xl text-sm border shadow-xs flex items-center justify-between gap-3 ${
              feedback.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', text: '' })}
              aria-label="Dismiss notification"
              className="text-lg leading-none font-semibold hover:opacity-70 cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* Elegant Filter Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative overflow-hidden bg-gradient-to-b from-[#faf9ff] via-[#f6f7fe] to-[#eef1fc] p-5 sm:p-6 rounded-2xl shadow-sm border border-indigo-200/75 space-y-4"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700/80 pt-0.5">
            <div className="p-1 rounded-md bg-indigo-100/90 text-indigo-600">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </div>
            <span>Filter Opportunities</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <input
              type="text"
              placeholder="Job title (e.g. Frontend)"
              className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              value={filters.title}
              onChange={(e) => setFilters({ ...filters, title: e.target.value })}
            />
            <input
              type="text"
              placeholder="Skills (e.g. React, Node)"
              className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              value={filters.skills}
              onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
            />
            <input
              type="text"
              placeholder="Location (e.g. Kolkata, Remote)"
              className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            />
            <input
              type="text"
              placeholder="Category (e.g. Full Stack)"
              className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-700 bg-white/85 hover:bg-white border border-indigo-200/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-sm shadow-indigo-200/80 transition-all cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search Jobs</span>
            </button>
          </div>
        </form>

        {/* Job Cards Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 bg-gradient-to-b from-[#fafbff] to-[#eef2fc] rounded-2xl border border-indigo-100 animate-pulse p-6"
              />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {jobs.map((job) => {
              const isInternship = job.type?.toLowerCase() === 'internship';
              const isAlreadyApplied = appliedJobIds.includes(job._id);
              const isApplying = applyingJobId === job._id;

              return (
                <div
                  key={job._id}
                  className={`group relative overflow-hidden p-6 rounded-2xl border shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 ${
                    isInternship
                      ? 'bg-gradient-to-b from-[#fffdf9] via-[#fdf9f2] to-[#f9f1e4] border-amber-200/80 hover:border-amber-300'
                      : 'bg-gradient-to-b from-[#fafbff] via-[#f5f8fe] to-[#ecf2fc] border-indigo-200/80 hover:border-indigo-300'
                  }`}
                >
                  {/* Top Gradient Accent Bar */}
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${
                      isInternship
                        ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500'
                        : 'bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400'
                    }`}
                  />

                  <div className="pt-0.5">
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {job.title}
                      </h3>
                      <span
                        className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full border ${
                          isInternship
                            ? 'bg-amber-100/90 text-amber-800 border-amber-200'
                            : 'bg-emerald-100/90 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {job.type}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mt-2.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-sky-500" />
                        {job.category}
                      </span>
                      {job.stipendOrSalary && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50/90 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                          <IndianRupee className="w-3 h-3" />
                          {job.stipendOrSalary}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-3.5 line-clamp-3 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {(job.requiredSkills || []).map((skill, idx) => (
                        <span
                          key={idx}
                          className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${
                            isInternship
                              ? 'bg-white/85 text-amber-900 border-amber-200/75'
                              : 'bg-white/85 text-indigo-800 border-indigo-200/75'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {isAlreadyApplied ? (
                    <button
                      type="button"
                      onClick={() => navigate('/student/dashboard')}
                      className="w-full flex items-center justify-center gap-1.5 bg-emerald-100 hover:bg-emerald-200/80 text-emerald-800 border border-emerald-200 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Applied · View Dashboard</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isApplying}
                      onClick={() => handleApply(job._id)}
                      className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200/80 transition-all cursor-pointer"
                    >
                      <span>{isApplying ? 'Applying...' : 'One-Click Apply'}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-gradient-to-b from-[#fafbff] to-[#f1f4fb] rounded-2xl border border-indigo-200/75 p-12 text-center space-y-2 shadow-sm">
            <p className="text-base font-semibold text-slate-800">No matching jobs found</p>
            <p className="text-sm text-slate-500">Try clearing or adjusting your search filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}