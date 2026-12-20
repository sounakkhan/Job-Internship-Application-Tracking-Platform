import { useState, useEffect, useMemo } from 'react';
import {
  PlusCircle,
  Users,
  FileText,
  CheckCircle2,
  Building2,
  Briefcase,
  LayoutGrid,
  Search,
  Sparkles,
  MapPin,
  XCircle,
} from 'lucide-react';
import CountUp from '../components/CountUp';
import axiosClient from '../api/axiosClient';
import { deleteJob } from '../api/jobApi';
import { useAuth } from '../context/AuthContext';
import ConfirmDangerModal from '../components/ConfirmDangerModal';

const STAGES = ['Applied', 'Shortlisted', 'Selected', 'Rejected'];

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('pipeline');
  const [searchQuery, setSearchQuery] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [editingJobId, setEditingJobId] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [companyProfile, setCompanyProfile] = useState({
    companyName: '',
    companyDescription: '',
    website: '',
  });
  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    type: 'Internship',
    category: 'Software Development',
    requiredSkills: '',
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchApplicants = async () => {
    try {
      const { data } = await axiosClient.get('/applications/recruiter');
      setApplicants(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const { data } = await axiosClient.get('/jobs');
      const allJobs = Array.isArray(data) ? data : [];
      setJobs(
        allJobs.filter((job) => {
          const recruiterId = typeof job.recruiter === 'object' ? job.recruiter?._id : job.recruiter;
          return recruiterId === user?.id;
        })
      );
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await axiosClient.get('/profile/me');
      if (data) {
        setCompanyProfile({
          companyName: data.companyName || '',
          companyDescription: data.companyDescription || '',
          website: data.website || '',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchApplicants();
    fetchJobs();
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timeout = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timeout);
  }, [successMessage]);

  const handleCompanyProfileSave = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    setSavingProfile(true);
    try {
      await axiosClient.put('/profile', companyProfile);
      setSuccessMessage('Company profile saved successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save company profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    setSubmitting(true);
    try {
      const payload = {
        ...jobForm,
        requiredSkills: jobForm.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingJobId) {
        const { data } = await axiosClient.put(`/jobs/${editingJobId}`, payload);
        setJobs((prev) => prev.map((job) => (job._id === editingJobId ? data : job)));
        setSuccessMessage('Job opportunity updated successfully.');
      } else {
        const { data } = await axiosClient.post('/jobs', payload);
        setJobs((prev) => [data, ...prev]);
        setSuccessMessage('Job opportunity published successfully.');
      }
      setEditingJobId(null);
      setJobForm({
        title: '',
        description: '',
        type: 'Internship',
        category: 'Software Development',
        requiredSkills: '',
        location: '',
      });
      setActiveTab('jobs');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to publish job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      await axiosClient.put(`/applications/${applicationId}/status`, { status });
      setApplicants((prev) =>
        prev.map((app) => (app._id === applicationId ? { ...app, status } : app))
      );
      setSuccessMessage(`Candidate status updated to ${status}.`);
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(err.response?.data?.message || 'Failed to update applicant status.');
    }
  };

  const handleResumeDownload = async (e, resumePath) => {
    e.preventDefault();
    try {
      const filename = resumePath.split('/').pop();
      const { data } = await axiosClient.get(`/resume/${encodeURIComponent(filename)}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(data);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(err.response?.data?.message || 'Could not open the resume.');
    }
  };

  const handleEditJob = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title || '',
      description: job.description || '',
      type: job.type || 'Internship',
      category: job.category || 'Software Development',
      requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : '',
      location: job.location || '',
    });
    setActiveTab('post-job');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingJobId(null);
    setJobForm({
      title: '',
      description: '',
      type: 'Internship',
      category: 'Software Development',
      requiredSkills: '',
      location: '',
    });
  };

  const handleDeleteJob = async () => {
    if (!confirmModal) return;
    const job = confirmModal;
    setDeletingJobId(job._id);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      await deleteJob(job._id);
      setJobs((current) => current.filter((item) => item._id !== job._id));
      setApplicants((current) =>
        current.filter((app) => (app.job?._id || app.job) !== job._id)
      );
      if (editingJobId === job._id) cancelEdit();
      setSuccessMessage('Job posting deleted successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to delete job posting.');
    } finally {
      setDeletingJobId(null);
      setConfirmModal(null);
    }
  };

  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applicants;
    return applicants.filter((app) => {
      const candidate = app.student?.name?.toLowerCase() || '';
      const role = app.job?.title?.toLowerCase() || '';
      return candidate.includes(q) || role.includes(q);
    });
  }, [applicants, searchQuery]);

  const stagePillStyle = (status) => {
    const styles = {
      Applied: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
      Shortlisted: 'bg-lime-400/15 text-lime-200 border-lime-400/35',
      Selected: 'bg-teal-400/20 text-teal-100 border-teal-300/45',
      Rejected: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
    };
    return styles[status] || 'bg-emerald-950/60 text-emerald-200 border-emerald-500/25';
  };

  const shortlistedCount = applicants.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = applicants.filter((a) => a.status === 'Selected').length;

  const navItems = [
    { id: 'pipeline', label: 'Pipeline', icon: LayoutGrid },
    { id: 'post-job', label: editingJobId ? 'Edit Role' : 'Post Role', icon: PlusCircle },
    { id: 'jobs', label: `My Jobs (${jobs.length})`, icon: Briefcase },
    { id: 'company', label: 'Company', icon: Building2 },
  ];

  return (
    <>
      <div className="min-h-[calc(100vh-4rem)] bg-[#050d09] text-emerald-50 relative overflow-x-clip">
        {/* Green Mist Ambient Glows */}
        <div className="pointer-events-none absolute -top-28 left-1/4 h-80 w-96 rounded-full bg-emerald-500/20 blur-3xl animate-drift" />
        <div className="pointer-events-none absolute bottom-0 right-1/5 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl animate-drift [animation-delay:-7s]" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 lg:grid-cols-[220px_1fr_280px] gap-6">
          {/* Left Rail */}
          <aside className="bg-[#0a1611]/95 border border-emerald-500/20 rounded-2xl p-3 h-fit space-y-1.5 shadow-lg shadow-black/35">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-emerald-500/25 to-teal-500/15 text-emerald-100 border border-emerald-400/45 shadow-[0_0_20px_rgba(16,185,129,0.16)]'
                    : 'text-emerald-100/60 hover:text-white hover:bg-emerald-500/10 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-emerald-300" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </aside>

          {/* Main Workspace */}
          <main className="space-y-6 min-w-0">
            <div className="bg-gradient-to-r from-[#0c1d16] via-[#0a1611] to-[#08130e] border border-emerald-500/25 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Recruiter Workspace</h1>
                <p className="text-xs sm:text-sm text-emerald-100/65">
                  {companyProfile.companyName || 'Create roles, review candidate resumes, and move applicants across stages.'}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-emerald-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter candidate or role..."
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#050d09] border border-emerald-500/25 rounded-xl text-emerald-50 placeholder:text-emerald-200/35 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Metrics */}
            <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-[#0e291e] via-[#0a1812] to-[#08120e] p-5 rounded-2xl border border-emerald-400/35 flex items-center gap-4 shadow-[0_0_24px_rgba(16,185,129,0.12)] hover:border-emerald-300/60 transition-all">
                <div className="w-11 h-11 rounded-xl bg-emerald-400/20 text-emerald-200 border border-emerald-400/35 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-emerald-100/65">Total Applicants</p>
                  <p className="text-2xl font-bold text-white"><CountUp value={applicants.length} /></p>
                </div>
              </div>
              <div className="bg-[#0a1611]/95 p-5 rounded-2xl border border-lime-400/25 flex items-center gap-4 hover:border-lime-300/50 transition-all">
                <div className="w-11 h-11 rounded-xl bg-lime-400/15 text-lime-200 border border-lime-400/30 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-emerald-100/65">Shortlisted</p>
                  <p className="text-2xl font-bold text-white"><CountUp value={shortlistedCount} /></p>
                </div>
              </div>
              <div className="bg-[#0a1611]/95 p-5 rounded-2xl border border-teal-400/25 flex items-center gap-4 hover:border-teal-300/50 transition-all">
                <div className="w-11 h-11 rounded-xl bg-teal-400/15 text-teal-200 border border-teal-400/30 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-emerald-100/65">Selected</p>
                  <p className="text-2xl font-bold text-white"><CountUp value={selectedCount} /></p>
                </div>
              </div>
            </div>

            {successMessage && (
              <div
                role="status"
                className="px-4 py-3 rounded-xl text-sm border bg-emerald-500/15 text-emerald-100 border-emerald-400/40 flex items-center justify-between gap-3"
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
                className="px-4 py-3 rounded-xl text-sm border bg-rose-500/15 text-rose-200 border-rose-400/35"
              >
                {errorMessage}
              </div>
            )}

            {/* Pipeline Board */}
            {activeTab === 'pipeline' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {STAGES.map((stage) => {
                  const stageApps = filteredApplicants.filter((a) => (a.status || 'Applied') === stage);
                  return (
                    <section
                      key={stage}
                      className="bg-[#0a1611]/90 border border-emerald-500/20 rounded-2xl p-3.5 space-y-3 min-h-[320px]"
                    >
                      <div className="flex items-center justify-between px-1">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${stagePillStyle(stage)}`}>
                          {stage}
                        </span>
                        <span className="text-xs font-semibold text-emerald-200/60">{stageApps.length}</span>
                      </div>

                      {stageApps.length === 0 ? (
                        <div className="border border-dashed border-emerald-500/20 rounded-xl p-6 text-center text-xs text-emerald-200/45">
                          No candidates in {stage.toLowerCase()}
                        </div>
                      ) : (
                        stageApps.map((app) => (
                          <article
                            key={app._id}
                            className="bg-[#06100c] border border-emerald-500/20 hover:border-emerald-400/50 rounded-xl p-3.5 space-y-2.5 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">
                                  {app.student?.name || 'Applicant'}
                                </p>
                                <p className="text-xs text-emerald-300/85 truncate">
                                  {app.job?.title || '—'}
                                </p>
                              </div>
                              {app.resumePath && (
                                <button
                                  type="button"
                                  onClick={(e) => handleResumeDownload(e, app.resumePath)}
                                  className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/25 cursor-pointer"
                                >
                                  Resume
                                </button>
                              )}
                            </div>

                            {app.job?.location && (
                              <p className="text-[11px] text-emerald-100/55 flex items-center gap-1">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{app.job.location}</span>
                              </p>
                            )}

                            <select
                              value={app.status || 'Applied'}
                              onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                              className={`w-full border rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none ${stagePillStyle(app.status || 'Applied')}`}
                            >
                              {STAGES.map((s) => (
                                <option key={s} value={s} className="bg-[#0a1611] text-emerald-50">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </article>
                        ))
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            {/* Post / Edit Job */}
            {activeTab === 'post-job' && (
              <form
                id="job-posting-form"
                onSubmit={handlePostJob}
                className="bg-[#0a1611]/95 p-6 rounded-2xl border border-emerald-500/25 space-y-4"
              >
                <div className="flex items-center gap-2 text-white font-semibold">
                  <PlusCircle className="w-5 h-5 text-emerald-300" />
                  <h2>{editingJobId ? 'Edit Job Posting' : 'Post a Job or Internship'}</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Role Title</label>
                    <input
                      type="text"
                      placeholder="Frontend Developer Intern"
                      required
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Opportunity Type</label>
                    <select
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={jobForm.type}
                      onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                    >
                      <option value="Internship">Internship</option>
                      <option value="Full-Time">Full-Time</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Location</label>
                    <input
                      type="text"
                      placeholder="Kolkata / Hybrid / Remote"
                      required
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Category</label>
                    <input
                      type="text"
                      placeholder="Web Development"
                      required
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={jobForm.category}
                      onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">
                      Required Skills (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="React, Tailwind CSS, REST APIs"
                      required
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={jobForm.requiredSkills}
                      onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-emerald-100/65 mb-1">Job Description</label>
                  <textarea
                    placeholder="Describe responsibilities, expectations, and eligibility..."
                    rows="3"
                    required
                    className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-60 text-[#04100b] px-5 py-2.5 rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(16,185,129,0.28)] transition-all cursor-pointer"
                  >
                    {submitting
                      ? editingJobId ? 'Updating...' : 'Publishing...'
                      : editingJobId ? 'Update Posting' : 'Publish Posting'}
                  </button>
                  {editingJobId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-emerald-100 bg-emerald-950/80 border border-emerald-500/25 hover:bg-emerald-900/60 cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* My Job Postings */}
            {activeTab === 'jobs' && (
              <div className="bg-[#0a1611]/95 rounded-2xl border border-emerald-500/25 overflow-hidden">
                <div className="px-6 py-4 border-b border-emerald-500/20">
                  <h2 className="text-base font-semibold text-white">My Job Postings</h2>
                </div>
                {jobs.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-emerald-200/55">
                    No job postings yet. Switch to Post Role to publish one.
                  </p>
                ) : (
                  <div className="divide-y divide-emerald-500/15">
                    {jobs.map((job) => (
                      <div key={job._id} className="px-6 py-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{job.title}</p>
                          <p className="text-xs text-emerald-100/60">{job.location} · {job.type}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditJob(job)}
                            className="text-xs font-medium text-emerald-200 bg-emerald-500/15 border border-emerald-400/30 hover:bg-emerald-500/25 px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmModal(job)}
                            disabled={deletingJobId === job._id}
                            className="text-xs font-semibold text-rose-200 bg-rose-500/15 border border-rose-400/30 hover:bg-rose-500/25 disabled:opacity-60 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            {deletingJobId === job._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Company Profile */}
            {activeTab === 'company' && (
              <form
                onSubmit={handleCompanyProfileSave}
                className="bg-[#0a1611]/95 p-6 rounded-2xl border border-emerald-500/25 space-y-4"
              >
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Building2 className="w-5 h-5 text-emerald-300" />
                  <h2>Company Profile</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Company Name</label>
                    <input
                      type="text"
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={companyProfile.companyName}
                      onChange={(e) => setCompanyProfile({ ...companyProfile, companyName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-emerald-100/65 mb-1">Website</label>
                    <input
                      type="url"
                      className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                      value={companyProfile.website}
                      onChange={(e) => setCompanyProfile({ ...companyProfile, website: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-100/65 mb-1">Company Description</label>
                  <textarea
                    rows="3"
                    className="w-full bg-[#050d09] border border-emerald-500/25 px-3.5 py-2.5 rounded-xl text-sm text-emerald-50 focus:outline-none focus:border-emerald-400"
                    value={companyProfile.companyDescription}
                    onChange={(e) => setCompanyProfile({ ...companyProfile, companyDescription: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-60 text-[#04100b] px-5 py-2.5 rounded-xl text-sm font-semibold shadow-[0_0_20px_rgba(16,185,129,0.28)] transition-all cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save Company Profile'}
                </button>
              </form>
            )}
          </main>

          {/* Right Quick Actions Rail */}
          <aside className="bg-gradient-to-b from-[#0c2118] to-[#0a1611] border border-emerald-500/25 rounded-2xl p-4 h-fit space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Hiring Copilot</h2>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
            </div>
            <p className="text-xs text-emerald-100/65 leading-relaxed">
              Review resumes and update stages directly inside the pipeline columns.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('post-job')}
              className="w-full text-left bg-[#06100c] hover:border-emerald-400/50 border border-emerald-500/20 rounded-xl p-3 transition-colors cursor-pointer"
            >
              <p className="text-xs font-semibold text-emerald-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span>Post New Opportunity</span>
              </p>
              <p className="text-[11px] text-emerald-100/55 mt-0.5">Publish an internship or full-time role</p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('company')}
              className="w-full text-left bg-[#06100c] hover:border-emerald-400/50 border border-emerald-500/20 rounded-xl p-3 transition-colors cursor-pointer"
            >
              <p className="text-xs font-semibold text-white">Edit Company Profile</p>
              <p className="text-[11px] text-emerald-100/55 mt-0.5">Update branding, website, and bio</p>
            </button>
            <div className="pt-2 border-t border-emerald-500/15 flex items-center gap-2 text-[11px] text-emerald-100/60">
              <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Rejected applicants stay grouped in the fourth column.</span>
            </div>
          </aside>
        </div>
      </div>

      <ConfirmDangerModal
        isOpen={Boolean(confirmModal)}
        title="Delete Job Posting?"
        message="Are you sure you really want to delete this job posting and all its applications? This action cannot be undone."
        confirmText="Yes, Delete"
        cancelText="No"
        onConfirm={handleDeleteJob}
        onCancel={() => setConfirmModal(null)}
        loading={deletingJobId === confirmModal?._id}
      />
    </>
  );
}