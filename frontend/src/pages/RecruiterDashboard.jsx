import { useState, useEffect } from 'react';
import { PlusCircle, Users, FileText, CheckCircle2, Building2, Briefcase, MapPin } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { deleteJob } from '../api/jobApi';
import { useAuth } from '../context/AuthContext';
import ConfirmDangerModal from '../components/ConfirmDangerModal';

export default function RecruiterDashboard() {
  const { user } = useAuth();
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
      setJobs(allJobs.filter((job) => {
        const recruiterId = typeof job.recruiter === 'object' ? job.recruiter?._id : job.recruiter;
        return recruiterId === user?.id;
      }));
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
    try {
      await axiosClient.put('/profile', companyProfile);
      setErrorMessage('');
      setSuccessMessage('Company profile saved successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(err.response?.data?.message || 'Failed to save company profile.');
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setEditingJobId(null);
      setJobForm({
        title: '',
        description: '',
        type: 'Internship',
        category: 'Software Development',
        requiredSkills: '',
        location: '',
      });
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
    window.document.getElementById('job-posting-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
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

  const statusSelectStyle = (status) => {
    const styles = {
      Applied: 'bg-sky-100/90 text-sky-800 border-sky-200',
      Shortlisted: 'bg-amber-100/90 text-amber-800 border-amber-200',
      Selected: 'bg-emerald-100/90 text-emerald-800 border-emerald-200',
      Rejected: 'bg-rose-100/90 text-rose-700 border-rose-200',
    };
    return styles[status] || 'bg-indigo-100/90 text-indigo-800 border-indigo-200';
  };

  const shortlistedCount = applicants.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = applicants.filter((a) => a.status === 'Selected').length;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#f6f7ff] via-[#f7fbff] to-[#fdf8f0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Recruiter Workspace
              </h1>
              <p className="text-sm text-slate-500">
                Create new roles, review candidate resumes, and update hiring statuses.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold bg-gradient-to-r from-indigo-50 to-sky-50 text-indigo-700 border border-indigo-200/80 px-3.5 py-1.5 rounded-full shadow-2xs">
              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
              {jobs.length} Active {jobs.length === 1 ? 'Posting' : 'Postings'}
            </span>
          </div>

          {/* Tinted Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-indigo-50/90 via-white to-indigo-100/60 p-5 rounded-2xl border border-indigo-200/70 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center ring-1 ring-indigo-200/70">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-indigo-700/80">Total Applicants</p>
                <p className="text-2xl font-bold text-slate-900">{applicants.length}</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50/90 via-white to-orange-100/60 p-5 rounded-2xl border border-amber-200/80 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center ring-1 ring-amber-200/70">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-amber-800/80">Shortlisted</p>
                <p className="text-2xl font-bold text-slate-900">{shortlistedCount}</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50/90 via-white to-teal-100/60 p-5 rounded-2xl border border-emerald-200/80 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center ring-1 ring-emerald-200/70">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-emerald-800/80">Selected</p>
                <p className="text-2xl font-bold text-slate-900">{selectedCount}</p>
              </div>
            </div>
          </div>

          {successMessage && (
            <div
              role="status"
              className="px-4 py-3 rounded-xl text-sm border bg-emerald-50 text-emerald-800 border-emerald-200 flex items-center justify-between gap-3 shadow-xs"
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
              className="px-4 py-3 rounded-xl text-sm border bg-rose-50 text-rose-800 border-rose-200 shadow-xs"
            >
              {errorMessage}
            </div>
          )}

          {/* Company Profile Card */}
          <form
            onSubmit={handleCompanyProfileSave}
            className="relative overflow-hidden bg-gradient-to-b from-[#faf9ff] via-[#f6f7fe] to-[#eef1fc] p-6 rounded-2xl shadow-sm border border-indigo-200/75 space-y-4"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

            <div className="flex items-center gap-2.5 text-slate-900 font-semibold pt-0.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-100/90 text-indigo-600 flex items-center justify-center ring-1 ring-indigo-200/80">
                <Building2 className="w-4.5 h-4.5" />
              </div>
              <h2 className="text-base tracking-tight">Company Profile</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Company Name
                </label>
                <input
                  type="text"
                  placeholder="Acme Technologies"
                  className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={companyProfile.companyName}
                  onChange={(e) => setCompanyProfile({ ...companyProfile, companyName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Website
                </label>
                <input
                  type="url"
                  placeholder="https://company.com"
                  className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={companyProfile.website}
                  onChange={(e) => setCompanyProfile({ ...companyProfile, website: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Company Description
              </label>
              <textarea
                rows="3"
                placeholder="Share what your team builds and your engineering culture..."
                className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                value={companyProfile.companyDescription}
                onChange={(e) => setCompanyProfile({ ...companyProfile, companyDescription: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200/80 transition-all cursor-pointer"
            >
              Save Company Profile
            </button>
          </form>

          {/* Post / Edit Opportunity Card */}
          <form
            id="job-posting-form"
            onSubmit={handlePostJob}
            className="relative overflow-hidden bg-gradient-to-b from-[#f7fbff] via-[#f2f8fe] to-[#e9f2fc] p-6 rounded-2xl shadow-sm border border-sky-200/80 space-y-4"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500" />

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
                <div className="w-9 h-9 rounded-xl bg-sky-100/90 text-sky-700 flex items-center justify-center ring-1 ring-sky-200/80">
                  <PlusCircle className="w-4.5 h-4.5" />
                </div>
                <h2 className="text-base tracking-tight">
                  {editingJobId ? 'Edit Job Posting' : 'Post a Job or Internship'}
                </h2>
              </div>
              {editingJobId && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  Editing Mode
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Role Title
                </label>
                <input
                  type="text"
                  placeholder="Frontend Developer Intern"
                  required
                  className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Opportunity Type
                </label>
                <select
                  className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition cursor-pointer"
                  value={jobForm.type}
                  onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                >
                  <option value="Internship">Internship</option>
                  <option value="Full-Time">Full-Time</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Kolkata / Hybrid / Remote"
                  required
                  className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={jobForm.location}
                  onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Category
                </label>
                <input
                  type="text"
                  placeholder="Web Development"
                  required
                  className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={jobForm.category}
                  onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="React, Tailwind CSS, REST APIs"
                  required
                  className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={jobForm.requiredSkills}
                  onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Job Description
              </label>
              <textarea
                placeholder="Describe responsibilities, expectations, and eligibility..."
                rows="3"
                required
                className="w-full bg-[#fcfefe] border border-sky-200/85 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                value={jobForm.description}
                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200/80 transition-all cursor-pointer"
              >
                {submitting
                  ? editingJobId
                    ? 'Updating...'
                    : 'Publishing...'
                  : editingJobId
                  ? 'Update Posting'
                  : 'Publish Posting'}
              </button>
              {editingJobId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white/85 hover:bg-white border border-sky-200/85 transition-colors cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* My Job Postings List */}
          {jobs.length > 0 && (
            <div className="relative overflow-hidden bg-gradient-to-b from-[#fafbff] via-[#f6f8fd] to-[#f1f4fb] rounded-2xl shadow-sm border border-indigo-200/75">
              <div className="px-6 py-4 border-b border-indigo-100/90 bg-gradient-to-r from-indigo-100/55 via-[#f8f9ff] to-sky-100/45 flex items-center justify-between">
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                  My Job Postings
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {jobs.length} {jobs.length === 1 ? 'role' : 'roles'}
                </span>
              </div>

              <div className="divide-y divide-indigo-100/70">
                {jobs.map((job) => {
                  const isInternship = job.type?.toLowerCase() === 'internship';
                  return (
                    <div
                      key={job._id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-indigo-50/45 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{job.title}</p>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              isInternship
                                ? 'bg-amber-100/90 text-amber-800 border-amber-200'
                                : 'bg-emerald-100/90 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {job.type}
                          </span>
                        </div>
                        <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                          {job.location}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditJob(job)}
                          className="text-xs font-semibold text-indigo-700 bg-white/90 hover:bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmModal(job)}
                          disabled={deletingJobId === job._id}
                          className="text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 disabled:opacity-60 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {deletingJobId === job._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Applicants Management Table */}
          <div className="relative overflow-hidden bg-gradient-to-b from-[#fafbff] via-[#f6f8fd] to-[#f1f4fb] rounded-2xl shadow-sm border border-indigo-200/75">
            <div className="px-6 py-4 border-b border-indigo-100/90 bg-gradient-to-r from-indigo-100/55 via-[#f8f9ff] to-amber-100/45 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Applicants Review
              </h2>
              <span className="text-xs font-medium text-slate-500">
                {applicants.length} {applicants.length === 1 ? 'applicant' : 'applicants'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-indigo-50/70 border-b border-indigo-100/90 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 font-semibold">Candidate</th>
                    <th className="py-3.5 px-6 font-semibold">Role Applied</th>
                    <th className="py-3.5 px-6 font-semibold">Resume</th>
                    <th className="py-3.5 px-6 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/60">
                  {applicants.map((app) => (
                    <tr key={app._id} className="hover:bg-indigo-50/50 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-slate-800">
                        {app.student?.name || 'Applicant'}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">{app.job?.title || '—'}</td>
                      <td className="py-3.5 px-6">
                        {app.resumePath ? (
                          <button
                            type="button"
                            onClick={(e) => handleResumeDownload(e, app.resumePath)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/90 hover:bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors cursor-pointer"
                          >
                            View Resume
                          </button>
                        ) : (
                          <span className="text-slate-400">N/A</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                          className={`border rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none transition ${statusSelectStyle(app.status)}`}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Selected">Selected</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {applicants.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-11 px-6 text-center text-slate-500 bg-[#fcfdff]/70"
                      >
                        No applications received yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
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