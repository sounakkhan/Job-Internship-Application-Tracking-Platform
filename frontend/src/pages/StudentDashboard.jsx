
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

  const [applications, setApplications] = useState([]);
  const [confirmModal, setConfirmModal] = useState(null);
  const [withdrawingApplicationId, setWithdrawingApplicationId] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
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

    try {
      const payload = {
        ...profile,
        skills: typeof profile.skills === 'string'
          ? profile.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : profile.skills,
      };

      await axiosClient.put('/profile', payload);

      setErrorMessage('');
      setSuccessMessage('Profile saved successfully!');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(
        err.response?.data?.message || 'Failed to update profile.'
      );
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];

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

    const formData = new FormData();
    formData.append('resume', resumeFile);

    try {
      const { data } = await axiosClient.post('/profile/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setProfile((prev) => ({
        ...prev,
        resumePath: data.resumePath
      }));

      setErrorMessage('');
      setSuccessMessage('Resume uploaded successfully!');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSuccessMessage('');
      setErrorMessage(
        err.response?.data?.message || 'Resume upload failed.'
      );
    }
  };

  const handleViewResume = async () => {
    try {
      const filename = profile.resumePath.split('/').pop();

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
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Welcome back, {user?.name || 'Student'}
              </h1>

              <p className="text-sm text-slate-500">
                Manage your unified profile, resume, and application pipeline.
              </p>
            </div>
          </div>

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
              </div>
            </div>

          </div>

          {/* Messages */}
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

          {/* Profile and Resume */}
          <div className="grid lg:grid-cols-2 gap-6">

            {/* Candidate Profile */}
            <form
              onSubmit={handleProfileSave}
              className="relative overflow-hidden bg-gradient-to-b from-[#faf9ff] via-[#f6f7fe] to-[#eef1fc] p-6 rounded-2xl shadow-sm border border-indigo-200/75 space-y-4"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

              <div className="flex items-center gap-2.5 text-slate-900 font-semibold pt-0.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100/90 text-indigo-600 flex items-center justify-center ring-1 ring-indigo-200/80">
                  <UserCog className="w-5 h-5" />
                </div>

                <h2 className="text-base tracking-tight">
                  Candidate Profile
                </h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Skills (comma-separated)
                </label>

                <input
                  type="text"
                  placeholder="React, Node.js, Java, Spring Boot, SQL"
                  className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  value={profile.skills}
                  onChange={(e) =>
                    setProfile({ ...profile, skills: e.target.value })
                  }
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Education
                  </label>

                  <input
                    type="text"
                    placeholder="B.Tech 2026"
                    className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    value={profile.education}
                    onChange={(e) =>
                      setProfile({ ...profile, education: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Phone
                  </label>

                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#fcfcff] border border-indigo-200/80 px-3.5 py-2.5 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200/80 transition-all cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>

            {/* Resume Upload */}
            <form
              onSubmit={handleResumeUpload}
              className="relative overflow-hidden bg-gradient-to-b from-[#f7fbff] via-[#f2f8fe] to-[#e9f2fc] p-6 rounded-2xl shadow-sm border border-sky-200/80 flex flex-col justify-between space-y-4"
            >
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

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={!resumeFile}
                  className="bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:opacity-80 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  Upload Resume
                </button>

                {profile.resumePath && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-medium text-emerald-800 bg-emerald-50/90 border border-emerald-200 px-3 py-1.5 rounded-lg truncate">
                      Uploaded: {profile.resumePath}
                    </span>

                    <button
                      type="button"
                      onClick={handleViewResume}
                      className="shrink-0 text-xs font-semibold text-indigo-700 bg-white/90 hover:bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      View Resume
                    </button>
                  </div>
                )}
              </div>
            </form>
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
