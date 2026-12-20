import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
  Layers,
  Check,
  Loader2,
  SearchX,
  Bookmark,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  FileText,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const AVATAR_TONES = [
  'from-violet-600 to-indigo-500',
  'from-fuchsia-600 to-purple-500',
  'from-indigo-500 to-sky-500',
  'from-purple-600 to-violet-400',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
];

// Same title always gets the same colour.
const toneFor = (text = '') =>
  AVATAR_TONES[[...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];

export default function JobBoard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ title: '', skills: '', location: '', category: '' });
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [sortBy, setSortBy] = useState('best');
  const [openGroups, setOpenGroups] = useState({ type: true, category: true });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [applyingId, setApplyingId] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);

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

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(filters);
  };

  const handleReset = () => {
    const empty = { title: '', skills: '', location: '', category: '' };
    setFilters(empty);
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSortBy('best');
    fetchJobs(empty);
  };

  const toggleItem = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleApply = async (jobId) => {
    setFeedback({ type: '', text: '' });
    setApplyingId(jobId);
    try {
      await axiosClient.post('/applications', { jobId });
      setAppliedIds((ids) => [...ids, jobId]);
      setFeedback({
        type: 'success',
        text: 'Application submitted! Track its progress in your dashboard.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err.response?.data?.message ||
          'Could not apply. Make sure your resume is uploaded.',
      });
    } finally {
      setApplyingId(null);
    }
  };

  const categories = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.category).filter(Boolean))),
    [jobs]
  );

  const visibleJobs = useMemo(() => {
    const filtered = jobs.filter((job) => {
      const matchType = selectedTypes.length === 0 || selectedTypes.includes(job.type);
      const matchCategory =
        selectedCategories.length === 0 || selectedCategories.includes(job.category);
      return matchType && matchCategory;
    });

    if (sortBy === 'newest') {
      return [...filtered].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }
    if (sortBy === 'title') {
      return [...filtered].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return filtered;
  }, [jobs, selectedTypes, selectedCategories, sortBy]);

  const initials = user?.name?.trim()
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    : 'SK';

  const resultsKey = `${selectedTypes.join(',')}-${selectedCategories.join(',')}-${sortBy}-${visibleJobs.length}`;

  return (
    <div className="relative overflow-x-clip min-h-[calc(100vh-4rem)] bg-[#090612] text-violet-50">
      {/* Ambient Violet Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-drift absolute -top-32 left-1/3 w-[34rem] h-[34rem] rounded-full bg-violet-600/20 blur-3xl" />
        <div className="animate-drift [animation-delay:-7s] absolute bottom-0 right-1/5 w-[28rem] h-[28rem] rounded-full bg-indigo-500/15 blur-3xl" />
      </div>

      {/* Top Search Bar */}
      <div className="relative z-10 bg-[#100b1f]/90 backdrop-blur-md border-b border-violet-500/20">
        <form
          onSubmit={handleSearchSubmit}
          className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-2.5 items-center"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-violet-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Job title (e.g. Frontend)"
              className="w-full pl-10 pr-3 py-2 rounded-xl text-sm bg-[#161029] text-violet-50 placeholder:text-violet-300/45 border border-violet-500/25 focus:outline-none focus:border-violet-400 transition-colors"
              value={filters.title}
              onChange={(e) => setFilters({ ...filters, title: e.target.value })}
            />
          </div>
          <input
            type="text"
            placeholder="Skills (e.g. React, Node)"
            className="w-full px-3.5 py-2 rounded-xl text-sm bg-[#161029] text-violet-50 placeholder:text-violet-300/45 border border-violet-500/25 focus:outline-none focus:border-violet-400 transition-colors"
            value={filters.skills}
            onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
          />
          <div className="relative">
            <MapPin className="w-4 h-4 text-violet-300/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Location (e.g. Kolkata)"
              className="w-full pl-10 pr-3 py-2 rounded-xl text-sm bg-[#161029] text-violet-50 placeholder:text-violet-300/45 border border-violet-500/25 focus:outline-none focus:border-violet-400 transition-colors"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            />
          </div>
          <input
            type="text"
            placeholder="Category (e.g. Full Stack)"
            className="w-full px-3.5 py-2 rounded-xl text-sm bg-[#161029] text-violet-50 placeholder:text-violet-300/45 border border-violet-500/25 focus:outline-none focus:border-violet-400 transition-colors"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-lg shadow-violet-950/60 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Main 3-Column Layout */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[220px_230px_1fr] gap-6 items-start">
        {/* Left Navigation, Match Radar & Profile Rail */}
        <aside className="hidden lg:flex flex-col gap-4 bg-[#120c24]/90 backdrop-blur-md border border-violet-500/20 rounded-2xl p-4">
          <div className="space-y-1">
            <Link
              to="/student/dashboard"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-violet-200/75 hover:bg-violet-500/10 hover:text-white transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/student/dashboard"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-violet-200/75 hover:bg-violet-500/10 hover:text-white transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>My Applications</span>
            </Link>
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold bg-violet-600/25 text-violet-100 border border-violet-400/35">
              <Search className="w-4 h-4 text-violet-300" />
              <span>Find Jobs</span>
            </div>
          </div>

          {/* Match Radar */}
          <div className="relative overflow-hidden rounded-2xl bg-[#191233] border border-violet-400/35 shadow-[0_0_28px_rgba(139,92,246,0.18)] p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-violet-200">
              <span>Match Radar</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                Live
              </span>
            </div>

            <div className="relative my-4 mx-auto w-24 h-24 rounded-full border border-violet-400/30 bg-[#100b24] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-3 rounded-full border border-violet-400/20" />
              <div className="radar-sweep absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(167,139,250,0.45)_55deg,transparent_120deg)]" />
              <div className="relative z-10 w-10 h-10 rounded-full bg-[#1a1336]/90 border border-violet-300/30 flex items-center justify-center">
                <span className="text-xs font-bold text-white">{appliedIds.length}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl bg-white/5 border border-violet-500/15 py-1.5">
                <p className="text-xs font-bold text-white">{visibleJobs.length}</p>
                <p className="text-[10px] text-violet-300/70">Matches</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-violet-500/15 py-1.5">
                <p className="text-xs font-bold text-white">{appliedIds.length}</p>
                <p className="text-[10px] text-violet-300/70">Applied</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-violet-500/15 py-1.5">
                <p className="text-xs font-bold text-white">{savedIds.length}</p>
                <p className="text-[10px] text-violet-300/70">Saved</p>
              </div>
            </div>
          </div>

          {/* Profile Card */}
          <div className="pt-3 border-t border-violet-500/20 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-violet-600/30 border border-violet-400/30 text-violet-100 text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {user?.name || 'Candidate'}
                </p>
                <p className="text-[11px] text-violet-300/65 truncate">
                  {user?.email || 'Sign in to apply'}
                </p>
              </div>
            </div>
            <Link
              to={user ? '/student/dashboard' : '/login'}
              className="block w-full text-center text-xs font-semibold py-2 rounded-xl bg-white/5 text-violet-100 border border-violet-500/25 hover:bg-violet-600/25 transition-colors"
            >
              {user ? 'Edit Profile' : 'Sign In'}
            </Link>
          </div>
        </aside>

        {/* Details Filter Rail */}
        <aside className="bg-[#120c24]/90 backdrop-blur-md border border-violet-500/20 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-violet-500/20">
            <span className="text-sm font-bold text-white flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-violet-300" />
              Details
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-violet-300 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setOpenGroups((prev) => ({ ...prev, type: !prev.type }))}
              className="w-full flex items-center justify-between text-xs font-bold text-violet-100 cursor-pointer"
            >
              <span>Job Type</span>
              {openGroups.type ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                openGroups.type ? 'grid-rows-[1fr] opacity-100 pt-1' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden space-y-1.5">
                {['Internship', 'Full-Time'].map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2 text-xs text-violet-200/80 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleItem(setSelectedTypes, type)}
                      className="rounded border-violet-400/40 bg-[#191233] text-violet-500 focus:ring-violet-500"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="space-y-1.5 pt-3 border-t border-violet-500/20">
              <button
                type="button"
                onClick={() => setOpenGroups((prev) => ({ ...prev, category: !prev.category }))}
                className="w-full flex items-center justify-between text-xs font-bold text-violet-100 cursor-pointer"
              >
                <span>Category</span>
                {openGroups.category ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  openGroups.category
                    ? 'grid-rows-[1fr] opacity-100 pt-1'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden space-y-1.5">
                  {categories.map((cat) => (
                    <label
                      key={cat}
                      className="flex items-center gap-2 text-xs text-violet-200/80 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleItem(setSelectedCategories, cat)}
                        className="rounded border-violet-400/40 bg-[#191233] text-violet-500 focus:ring-violet-500"
                      />
                      <span className="truncate">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Results Grid */}
        <main className="space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-white">
                Showing Results: {visibleJobs.length}
              </h1>
              <p className="text-xs text-violet-300/70">
                {filters.title || 'All Roles'} · {filters.location || 'All Locations'}
              </p>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#150f2b] border border-violet-500/25 rounded-xl px-3.5 py-2 text-xs font-semibold text-violet-100 focus:outline-none focus:border-violet-400 w-fit"
            >
              <option value="best">Best Matches</option>
              <option value="newest">Newest First</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>

          {feedback.text && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`animate-pop px-4 py-3 rounded-xl text-sm border ${
                feedback.type === 'error'
                  ? 'bg-rose-500/15 text-rose-200 border-rose-500/35'
                  : 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {loading ? (
            <div className="grid md:grid-cols-2 gap-4" aria-busy="true">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-[#140e28] rounded-2xl border border-violet-500/20 p-5 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="skeleton w-11 h-11 rounded-xl" />
                    <div className="skeleton h-5 w-1/2 rounded-md" />
                  </div>
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-5/6 rounded" />
                  <div className="skeleton h-9 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : visibleJobs.length > 0 ? (
            <div key={resultsKey} className="stagger animate-rise grid md:grid-cols-2 gap-4">
              {visibleJobs.map((job) => {
                const isInternship = job.type?.toLowerCase() === 'internship';
                const isSaved = savedIds.includes(job._id);
                return (
                  <article
                    key={job._id}
                    className="group bg-[#140e28]/95 backdrop-blur-sm p-5 rounded-2xl border border-violet-500/25 hover:border-violet-400/60 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(109,40,217,0.22)] transition-all duration-200 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br ${toneFor(job.title)} text-white font-display font-bold flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-300`}
                          >
                            {job.title?.charAt(0).toUpperCase() || 'J'}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-base text-white truncate group-hover:text-violet-300 transition-colors">
                              {job.title}
                            </h3>
                            <p className="text-xs text-violet-300/70 flex items-center gap-1 truncate">
                              <Layers className="w-3 h-3 text-violet-400/70 shrink-0" />
                              <span className="truncate">{job.category}</span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleItem(setSavedIds, job._id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                          className={`p-2 rounded-xl border transition-all duration-200 active:scale-90 cursor-pointer ${
                            isSaved
                              ? 'bg-violet-500/20 border-violet-400/50 text-violet-200'
                              : 'bg-[#1b1336] border-violet-500/20 text-violet-300/70 hover:text-white hover:border-violet-400/40'
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isSaved ? 'fill-current scale-110' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <p className="text-xs text-violet-200/75 line-clamp-2 leading-relaxed">
                        {job.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                            isInternship
                              ? 'bg-amber-500/15 text-amber-200 border-amber-400/30'
                              : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30'
                          }`}
                        >
                          {job.type}
                        </span>
                        {(job.requiredSkills || []).slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium bg-violet-500/12 text-violet-200 border border-violet-500/20 px-2.5 py-0.5 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-violet-500/15 flex items-center justify-between gap-3">
                      <span className="text-xs text-violet-300/75 flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </span>

                      {appliedIds.includes(job._id) ? (
                        <span className="animate-pop shrink-0 inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-200 border border-emerald-400/35 px-3.5 py-2 rounded-xl text-xs font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleApply(job._id)}
                          disabled={applyingId === job._id}
                          className="shrink-0 inline-flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 active:scale-[0.98] disabled:opacity-70 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm shadow-violet-950/60 transition-all cursor-pointer"
                        >
                          {applyingId === job._id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Applying...</span>
                            </>
                          ) : (
                            <span>Apply Now</span>
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="animate-pop bg-[#120c24] rounded-2xl border border-violet-500/20 p-12 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-violet-500/15 text-violet-300 flex items-center justify-center animate-float">
                <SearchX className="w-8 h-8" />
              </div>
              <p className="text-base font-semibold text-white">No jobs match these filters</p>
              <p className="text-sm text-violet-300/70">
                Remove a filter or two, or reset to see every opening.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-xl text-sm font-semibold text-violet-100 bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/35 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}