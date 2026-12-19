<<<<<<< HEAD

import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { withdrawApplication } from "../api/applicationApi";
import { useAuth } from "../context/AuthContext";
import ConfirmDangerModal from "../components/ConfirmDangerModal";
import { FileUp, CheckCircle2, Clock, Award, UserCog } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    skills: '',
    education: '',
    phone: '',
    resumePath: ''
  });

=======
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  LayoutDashboard,
  MapPin,
  Plus,
  Search,
  Sparkles,
  UserCog,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { withdrawApplication } from '../api/applicationApi';
import { useAuth } from '../context/AuthContext';
import ConfirmDangerModal from '../components/ConfirmDangerModal';
import CountUp from '../components/CountUp';

const STAGES = [
  { key: 'Applied', label: 'Applied', dot: 'bg-orange-400', badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  { key: 'Shortlisted', label: 'Shortlisted', dot: 'bg-amber-300', badge: 'bg-amber-500/15 text-amber-200 border-amber-400/30' },
  { key: 'Selected', label: 'Selected', dot: 'bg-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { key: 'Rejected', label: 'Rejected', dot: 'bg-rose-400', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
];

export default function StudentDashboard() {
  const { user, token } = useAuth();
  const [activeNav, setActiveNav] = useState('applications');
  const [stageFilter, setStageFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState({ skills: '', education: '', phone: '', resumePath: '' });
>>>>>>> b08dcb3 (new frontend)
  const [applications, setApplications] = useState([]);
  const [confirmModal, setConfirmModal] = useState(null);
  const [withdrawingApplicationId, setWithdrawingApplicationId] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function fetchProfile() {
    try {
      const { data } = await axiosClient.get('/profile/me');

      if (data) {
        setProfile({
          skills: Array.isArray(data.skills)
            ? data.skills.join(', ')
            : data.skills || '',
          education: data.education || '',
          phone: data.phone || '',
          resumePath: data.resumePath || '',
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchMyApplications() {
    try {
      const { data } = await axiosClient.get('/applications/my');
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetchProfile();
    fetchMyApplications();
  }, []);

  useEffect(() => {
    if (!successMessage) return undefined;

    const timeout = setTimeout(() => setSuccessMessage(''), 4000);

    return () => clearTimeout(timeout);
  }, [successMessage]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
<<<<<<< HEAD

=======
    setSavingProfile(true);
>>>>>>> b08dcb3 (new frontend)
    try {
      const payload = {
        ...profile,
        skills:
          typeof profile.skills === 'string'
            ? profile.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : profile.skills,
      };

      await axiosClient.put('/profile', payload);

      setErrorMessage('');
      setSuccessMessage('Profile saved successfully!');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSuccessMessage('');
<<<<<<< HEAD
      setErrorMessage(
        err.response?.data?.message || 'Failed to update profile.'
      );
=======
      setErrorMessage(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
>>>>>>> b08dcb3 (new frontend)
    }
  };

  const handleResumeChange = (e) => {
<<<<<<< HEAD
    const file = e.target.files[0];

=======
    const file = e.target.files?.[0];
>>>>>>> b08dcb3 (new frontend)
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(file.type)) {
      setSuccessMessage('');
      setErrorMessage('Only PDF, DOC, or DOCX files are allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setSuccessMessage('');
      setErrorMessage('File size must not exceed 2 MB.');
      e.target.value = '';
      return;
    }
    setErrorMessage('');
    setResumeFile(file);
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();

    if (!resumeFile) return;
<<<<<<< HEAD

=======
    setUploadingResume(true);
>>>>>>> b08dcb3 (new frontend)
    const formData = new FormData();
    formData.append('resume', resumeFile);

    try {
      const { data } = await axiosClient.post('/profile/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
<<<<<<< HEAD

      setProfile((prev) => ({
        ...prev,
        resumePath: data.resumePath
      }));

=======
      setProfile((prev) => ({ ...prev, resumePath: data.resumePath }));
      setResumeFile(null);
>>>>>>> b08dcb3 (new frontend)
      setErrorMessage('');
      setSuccessMessage('Resume uploaded successfully!');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSuccessMessage('');
<<<<<<< HEAD
      setErrorMessage(
        err.response?.data?.message || 'Resume upload failed.'
      );
=======
      setErrorMessage(err.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
>>>>>>> b08dcb3 (new frontend)
    }
  };

  const handleViewResume = async () => {
    try {
      const filename = profile.resumePath.split('/').pop();
<<<<<<< HEAD

      const response = await axiosClient.get(
        `/resume/${encodeURIComponent(filename)}`,
        {
          responseType: 'blob',
        }
      );

      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], {
          type: response.headers['content-type'],
        })
      );

=======
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${apiUrl}/resume/${encodeURIComponent(filename)}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const fileURL = window.URL.createObjectURL(
        new Blob([response.data], { type: response.headers['content-type'] })
      );
>>>>>>> b08dcb3 (new frontend)
      window.open(fileURL, '_blank');

      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);

    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(
        err.response?.data?.message || 'Could not open your resume.'
      );
    }
  };

  const handleWithdrawApplication = async () => {
    if (!confirmModal) return;

    const application = confirmModal;
    setWithdrawingApplicationId(application._id);

    try {
      await withdrawApplication(application._id);

      setApplications((current) =>
        current.filter((app) => app._id !== application._id)
      );

      setErrorMessage('');
      setSuccessMessage('Application withdrawn successfully.');
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(
        err.response?.data?.message || 'Failed to withdraw application.'
      );
    } finally {
      setWithdrawingApplicationId(null);
      setConfirmModal(null);
    }
  };

<<<<<<< HEAD
  const statusBadge = (status) => {
    const colors = {
      Applied: 'bg-sky-100/90 text-sky-800 border-sky-200',
      Shortlisted: 'bg-amber-100/90 text-amber-800 border-amber-200',
      Selected: 'bg-emerald-100/90 text-emerald-800 border-emerald-200',
      Rejected: 'bg-rose-100/90 text-rose-700 border-rose-200',
    };

    return colors[status] || 'bg-indigo-100/90 text-indigo-800 border-indigo-200';
  };

  const shortlistedCount = applications.filter(
    (app) => app.status === 'Shortlisted'
  ).length;

  const selectedCount = applications.filter(
    (app) => app.status === 'Selected'
  ).length;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#f6f7ff] via-[#f7fbff] to-[#fdf8f0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
=======
  const shortlistedCount = applications.filter((app) => app.status === 'Shortlisted').length;
  const selectedCount = applications.filter((app) => app.status === 'Selected').length;
  const rejectedCount = applications.filter((app) => app.status === 'Rejected').length;

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStage = stageFilter === 'All' || (app.status || 'Applied') === stageFilter;
      const title = app.job?.title?.toLowerCase() || '';
      const location = app.job?.location?.toLowerCase() || '';
      const matchesSearch = !q || title.includes(q) || location.includes(q);
      return matchesStage && matchesSearch;
    });
  }, [applications, search, stageFilter]);

  const visibleStages =
    stageFilter === 'All' ? STAGES : STAGES.filter((stage) => stage.key === stageFilter);

  const initials = user?.name?.trim()
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    : 'ST';

  const nextActions = [
    {
      title: profile.resumePath ? 'Resume on file' : 'Upload resume',
      sub: profile.resumePath ? 'PDF/DOCX ready' : 'Required to apply',
      tag: profile.resumePath ? 'Ready' : 'High',
      tagClass: profile.resumePath
        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
        : 'bg-orange-500/20 text-orange-200 border border-orange-400/35',
      onClick: () => setActiveNav('documents'),
    },
    {
      title: profile.skills ? 'Update skills' : 'Add your skills',
      sub: profile.skills ? 'Synced with profile' : 'Improve visibility',
      tag: profile.skills ? 'Synced' : 'Medium',
      tagClass: profile.skills
        ? 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
        : 'bg-stone-800 text-stone-300 border border-stone-700',
      onClick: () => setActiveNav('profile'),
    },
    {
      title: 'Browse open roles',
      sub: 'Apply with one click',
      tag: 'Jobs',
      tagClass: 'bg-orange-500/15 text-orange-300 border border-orange-500/30',
      to: '/jobs',
    },
  ];

  return (
    <>
      <div className="min-h-[calc(100vh-4rem)] bg-[#0c0a09] text-stone-100 flex relative overflow-x-clip">
        <div className="pointer-events-none absolute -top-28 left-1/3 h-80 w-96 rounded-full bg-orange-500/15 blur-3xl" />

        {/* Left Sidebar Rail */}
        <aside className="relative z-10 hidden md:flex w-56 shrink-0 flex-col bg-[#120f0d] border-r border-stone-800/90 p-4 gap-1.5">
          <div className="flex items-center gap-2.5 px-2.5 pb-4 mb-2 border-b border-stone-800">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-stone-950 flex items-center justify-center shadow-sm shadow-orange-950/50">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="font-bold text-white tracking-tight">SkillSync</span>
          </div>

          {[
            { id: 'applications', label: 'Applications', icon: LayoutDashboard },
            { id: 'profile', label: 'My Profile', icon: UserCog },
            { id: 'documents', label: 'Documents', icon: FileText },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveNav(id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeNav === id
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 font-semibold shadow-sm shadow-orange-950/40'
                  : 'text-stone-400 hover:text-white hover:bg-stone-800/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}

          <Link
            to="/jobs"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-400 hover:text-white hover:bg-stone-800/70 transition-all"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Job Search</span>
          </Link>
        </aside>

        {/* Main Workspace */}
        <main className="relative z-10 flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Header + Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
>>>>>>> b08dcb3 (new frontend)
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome back, {user?.name || 'Student'}
              </h1>
<<<<<<< HEAD

              <p className="text-sm text-slate-500">
=======
              <p className="text-sm text-stone-400">
>>>>>>> b08dcb3 (new frontend)
                Manage your unified profile, resume, and application pipeline.
              </p>
            </div>

<<<<<<< HEAD
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            <div className="bg-gradient-to-br from-indigo-50/90 via-white to-indigo-100/60 p-5 rounded-2xl border border-indigo-200/70 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center ring-1 ring-indigo-200/70">
                <Clock className="w-5 h-5" />
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-700/80">
                  Total Applied
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {applications.length}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50/90 via-white to-orange-100/60 p-5 rounded-2xl border border-amber-200/80 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center ring-1 ring-amber-200/70">
                <CheckCircle2 className="w-5 h-5" />
              </div>

              <div>
                <p className="text-xs font-medium text-amber-800/80">
                  Shortlisted
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {shortlistedCount}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50/90 via-white to-teal-100/60 p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center ring-1 ring-emerald-200/70">
                <Award className="w-5 h-5" />
              </div>

              <div>
                <p className="text-xs font-medium text-emerald-800/80">
                  Offers / Selected
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {selectedCount}
                </p>
=======
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/30">
                {applications.length} Active Applications
              </span>
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search role or location..."
                  className="pl-9 pr-3 py-2 text-sm bg-[#171412] text-stone-100 placeholder:text-stone-500 border border-stone-800 rounded-xl focus:outline-none focus:border-orange-500 w-52"
                />
>>>>>>> b08dcb3 (new frontend)
              </div>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-stone-950 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm shadow-orange-950/40 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Find Jobs</span>
              </Link>
            </div>

          </div>

<<<<<<< HEAD
          {/* Messages */}
=======
          {/* Mobile Section Pills */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-1">
            {[
              { id: 'applications', label: 'Applications' },
              { id: 'profile', label: 'My Profile' },
              { id: 'documents', label: 'Documents' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveNav(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  activeNav === tab
                    ? 'bg-orange-500 text-stone-950'
                    : 'bg-[#171412] text-stone-300 border border-stone-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Alerts */}
>>>>>>> b08dcb3 (new frontend)
          {successMessage && (
            <div
              role="status"
              className="px-4 py-3 rounded-xl text-sm border bg-emerald-500/15 text-emerald-200 border-emerald-500/35 flex items-center justify-between gap-3"
            >
              <span>{successMessage}</span>

              <button
                type="button"
                onClick={() => setSuccessMessage('')}
                aria-label="Dismiss success message"
                className="text-lg leading-none font-semibold hover:opacity-70 cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="px-4 py-3 rounded-xl text-sm border bg-rose-500/15 text-rose-200 border-rose-500/35"
            >
              {errorMessage}
            </div>
          )}

<<<<<<< HEAD
          {/* Profile and Resume */}
          <div className="grid lg:grid-cols-2 gap-6">

            {/* Candidate Profile */}
=======
          {/* Candidate Summary + Hero Stat Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_2fr] gap-4">
            <div className="bg-[#171412] border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-stone-950 font-bold text-sm flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-white truncate">{user?.name || 'Student'}</p>
                <p className="text-xs text-stone-400 truncate">
                  {profile.education || 'Candidate'} ·{' '}
                  <span className="text-emerald-400 font-semibold">Actively Applying</span>
                </p>
              </div>
            </div>

            <div className="stagger grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="px-4 py-3.5 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-stone-950 flex items-center gap-2.5 shadow-lg shadow-orange-950/35">
                <Clock className="w-4 h-4 shrink-0" />
                <div>
                  <p className="text-lg font-extrabold leading-none">
                    <CountUp value={applications.length} />
                  </p>
                  <p className="text-[11px] font-semibold opacity-90 mt-0.5">Total Applied</p>
                </div>
              </div>
              <div className="px-4 py-3.5 rounded-2xl bg-[#171412] border border-amber-500/25 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    <CountUp value={shortlistedCount} />
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Shortlisted</p>
                </div>
              </div>
              <div className="px-4 py-3.5 rounded-2xl bg-[#171412] border border-emerald-500/25 flex items-center gap-2.5">
                <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    <CountUp value={selectedCount} />
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Offers</p>
                </div>
              </div>
              <div className="px-4 py-3.5 rounded-2xl bg-[#171412] border border-rose-500/25 flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    <CountUp value={rejectedCount} />
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">Rejected</p>
                </div>
              </div>
            </div>
          </div>

          {/* Applications Board + Next Actions */}
          {activeNav === 'applications' && (
            <>
              <div className="border-b border-stone-800 flex items-center gap-5 overflow-x-auto">
                {['All', 'Applied', 'Shortlisted', 'Selected', 'Rejected'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStageFilter(tab)}
                    className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                      stageFilter === tab
                        ? 'border-orange-500 text-orange-400'
                        : 'border-transparent text-stone-400 hover:text-white'
                    }`}
                  >
                    {tab === 'All' ? 'All Applications' : tab}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[1fr_270px] gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                  {visibleStages.map((stage) => {
                    const items = filteredApplications.filter(
                      (app) => (app.status || 'Applied') === stage.key
                    );
                    return (
                      <section key={stage.key} className="space-y-3">
                        <div className="flex items-center gap-2 px-1">
                          <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                          <h2 className="text-sm font-bold text-stone-100">{stage.label}</h2>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${stage.badge}`}>
                            {items.length}
                          </span>
                        </div>

                        {items.length === 0 ? (
                          <div className="bg-[#171412] border border-dashed border-stone-800 rounded-2xl p-5 text-center text-xs text-stone-500">
                            No applications here yet
                          </div>
                        ) : (
                          items.map((app) => (
                            <article
                              key={app._id}
                              className="bg-[#171412] border border-stone-800 hover:border-orange-500/45 rounded-2xl p-4 space-y-2.5 transition-all"
                            >
                              <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-orange-500/15 text-orange-300 border border-orange-500/25 font-bold text-xs flex items-center justify-center shrink-0">
                                  {(app.job?.title || 'JB').slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-white leading-snug line-clamp-2">
                                    {app.job?.title || 'Role'}
                                  </p>
                                  {app.job?.location && (
                                    <p className="text-xs text-stone-400 flex items-center gap-1 mt-0.5">
                                      <MapPin className="w-3 h-3 shrink-0" />
                                      <span className="truncate">{app.job.location}</span>
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-stone-400">
                                <span>
                                  {new Date(app.appliedDate || app.createdAt).toLocaleDateString()}
                                </span>
                                {app.status === 'Applied' && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmModal(app)}
                                    disabled={withdrawingApplicationId === app._id}
                                    className="font-semibold text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 disabled:opacity-60 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                  >
                                    {withdrawingApplicationId === app._id ? 'Withdrawing...' : 'Withdraw'}
                                  </button>
                                )}
                              </div>
                            </article>
                          ))
                        )}
                      </section>
                    );
                  })}
                </div>

                {/* Next Actions */}
                <aside className="bg-[#171412] border border-stone-800 rounded-2xl p-4 h-fit space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Next Actions</h2>
                    <Sparkles className="w-4 h-4 text-orange-400" />
                  </div>
                  {nextActions.map((item) => {
                    const card = (
                      <div className="w-full text-left p-3 rounded-xl border border-stone-800 hover:border-orange-500/45 bg-[#120f0d] transition-all flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-white">{item.title}</p>
                          <p className="text-[11px] text-stone-400 mt-0.5">{item.sub}</p>
                        </div>
                        <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${item.tagClass}`}>
                          {item.tag}
                        </span>
                      </div>
                    );
                    return item.to ? (
                      <Link key={item.title} to={item.to} className="block">
                        {card}
                      </Link>
                    ) : (
                      <button
                        key={item.title}
                        type="button"
                        onClick={item.onClick}
                        className="block w-full cursor-pointer"
                      >
                        {card}
                      </button>
                    );
                  })}
                </aside>
              </div>
            </>
          )}

          {/* Profile Tab */}
          {activeNav === 'profile' && (
>>>>>>> b08dcb3 (new frontend)
            <form
              onSubmit={handleProfileSave}
              className="max-w-2xl bg-[#171412] p-6 rounded-2xl border border-stone-800 space-y-4"
            >
<<<<<<< HEAD
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

              <div className="flex items-center gap-2.5 text-slate-900 font-semibold pt-0.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100/90 text-indigo-600 flex items-center justify-center ring-1 ring-indigo-200/80">
                  <UserCog className="w-5 h-5" />
                </div>

                <h2 className="text-base tracking-tight">
                  Candidate Profile
                </h2>
=======
              <div className="flex items-center gap-2 text-white font-semibold">
                <UserCog className="w-5 h-5 text-orange-400" />
                <h2>Candidate Profile</h2>
>>>>>>> b08dcb3 (new frontend)
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-400 mb-1">
                  Skills (comma-separated)
                </label>

                <input
                  type="text"
                  placeholder="React, Node.js, Java, Spring Boot, SQL"
                  className="w-full bg-[#0c0a09] border border-stone-800 text-stone-100 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                  value={profile.skills}
                  onChange={(e) =>
                    setProfile({ ...profile, skills: e.target.value })
                  }
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
<<<<<<< HEAD
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Education
                  </label>

=======
                  <label className="block text-xs font-medium text-stone-400 mb-1">Education</label>
>>>>>>> b08dcb3 (new frontend)
                  <input
                    type="text"
                    placeholder="B.Tech 2026"
                    className="w-full bg-[#0c0a09] border border-stone-800 text-stone-100 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    value={profile.education}
                    onChange={(e) =>
                      setProfile({ ...profile, education: e.target.value })
                    }
                  />
                </div>

                <div>
<<<<<<< HEAD
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Phone
                  </label>

=======
                  <label className="block text-xs font-medium text-stone-400 mb-1">Phone</label>
>>>>>>> b08dcb3 (new frontend)
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0c0a09] border border-stone-800 text-stone-100 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 disabled:opacity-60 text-stone-950 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}

          {/* Documents / Resume Tab */}
          {activeNav === 'documents' && (
            <form
              onSubmit={handleResumeUpload}
              className="max-w-2xl bg-[#171412] p-6 rounded-2xl border border-stone-800 flex flex-col justify-between space-y-4"
            >
<<<<<<< HEAD
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500" />

              <div className="space-y-3.5 pt-0.5">
                <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
                  <div className="w-9 h-9 rounded-xl bg-sky-100/90 text-sky-700 flex items-center justify-center ring-1 ring-sky-200/80">
                    <FileUp className="w-5 h-5" />
                  </div>

                  <h2 className="text-base tracking-tight">
                    Resume (PDF / DOC / DOCX)
                  </h2>
                </div>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-sky-300/90 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer bg-[#fcfefe]/85 hover:bg-indigo-50/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 ring-1 ring-indigo-100">
                    <FileUp className="w-5 h-5" />
                  </div>

                  <span className="text-sm font-medium text-slate-700">
                    {resumeFile
                      ? resumeFile.name
                      : 'Click to choose your resume file'}
                  </span>

                  <span className="text-xs text-slate-500 mt-1">
                    Max file size: 2 MB
                  </span>

=======
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <FileUp className="w-5 h-5 text-orange-400" />
                  <h2>Resume (PDF / DOC / DOCX)</h2>
                </div>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-700 hover:border-orange-400 rounded-xl p-6 text-center cursor-pointer bg-[#0c0a09]/70 transition-colors">
                  <FileUp className="w-7 h-7 text-orange-400 mb-2" />
                  <span className="text-sm font-medium text-stone-200">
                    {resumeFile ? resumeFile.name : 'Click to choose your resume file'}
                  </span>
                  <span className="text-xs text-stone-500 mt-1">Max file size: 2 MB</span>
>>>>>>> b08dcb3 (new frontend)
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={!resumeFile || uploadingResume}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 disabled:opacity-40 text-stone-950 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                >
                  {uploadingResume ? 'Uploading...' : 'Upload Resume'}
                </button>

                {profile.resumePath && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-lg truncate">
                      Uploaded: {profile.resumePath}
                    </span>

                    <button
                      type="button"
                      onClick={handleViewResume}
                      className="shrink-0 text-xs font-semibold text-orange-200 bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      View Resume
                    </button>
                  </div>
                )}
              </div>
            </form>
<<<<<<< HEAD
          </div>

          {/* Application History */}
          <div className="relative overflow-hidden bg-gradient-to-b from-[#fafbff] via-[#f6f8fd] to-[#f1f4fb] rounded-2xl shadow-sm border border-indigo-200/75">

            <div className="px-6 py-4 border-b border-indigo-100/90 bg-gradient-to-r from-indigo-100/55 via-[#f8f9ff] to-amber-100/45 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Application History
              </h2>

              <span className="text-xs font-medium text-slate-500">
                {applications.length}{' '}
                {applications.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-50/70 border-b border-indigo-100/90 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 font-semibold">Job Title</th>
                    <th className="py-3.5 px-6 font-semibold">Location</th>
                    <th className="py-3.5 px-6 font-semibold">Applied Date</th>
                    <th className="py-3.5 px-6 font-semibold">Status</th>
                    <th className="py-3.5 px-6 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-indigo-100/60 text-sm">
                  {applications.map((app) => (
                    <tr
                      key={app._id}
                      className="hover:bg-indigo-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-semibold text-slate-800">
                        {app.job?.title || 'Role'}
                      </td>

                      <td className="py-3.5 px-6 text-slate-600">
                        {app.job?.location || '—'}
                      </td>

                      <td className="py-3.5 px-6 text-slate-500">
                        {new Date(
                          app.appliedDate || app.createdAt
                        ).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-6">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-6">
                        {app.status === 'Applied' && (
                          <button
                            type="button"
                            onClick={() => setConfirmModal(app)}
                            disabled={
                              withdrawingApplicationId === app._id
                            }
                            className="text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 disabled:opacity-60 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            {withdrawingApplicationId === app._id
                              ? 'Withdrawing...'
                              : 'Withdraw'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {applications.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-11 px-6 text-center text-slate-500 bg-[#fcfdff]/70"
                      >
                        No applications submitted yet. Browse jobs to apply with one click.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
=======
          )}
        </main>
>>>>>>> b08dcb3 (new frontend)
      </div>

      <ConfirmDangerModal
        isOpen={Boolean(confirmModal)}
        title="Withdraw Application?"
        message="Are you sure you really want to withdraw this application? This action cannot be undone."
        confirmText="Yes, Withdraw"
        cancelText="No"
        onConfirm={handleWithdrawApplication}
        onCancel={() => setConfirmModal(null)}
        loading={withdrawingApplicationId === confirmModal?._id}
      />
    </>
  );
}
