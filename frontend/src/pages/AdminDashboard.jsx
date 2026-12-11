import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Briefcase,
  ClipboardList,
  GraduationCap,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  deleteJobByAdmin,
  deleteUserByAdmin,
  getAdminStats,
  getAllJobsAdmin,
  getAllUsers,
} from '../api/adminApi';
import ConfirmDangerModal from '../components/ConfirmDangerModal';
import { useAuth } from '../context/AuthContext';

const emptyStats = {
  totalUsers: 0,
  totalStudents: 0,
  totalRecruiters: 0,
  totalJobs: 0,
  totalApplications: 0,
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(emptyStats);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [confirmModal, setConfirmModal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchAdminData = useCallback(async () => {
    const [nextStats, nextUsers, nextJobs] = await Promise.all([
      getAdminStats(),
      getAllUsers(),
      getAllJobsAdmin(),
    ]);
    setStats(nextStats);
    setUsers(Array.isArray(nextUsers) ? nextUsers : []);
    setJobs(Array.isArray(nextJobs) ? nextJobs : []);
  }, []);

  useEffect(() => {
    fetchAdminData()
      .catch((err) => setErrorMessage(err.response?.data?.message || 'Failed to load admin data.'))
      .finally(() => setLoading(false));
  }, [fetchAdminData]);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timeout = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timeout);
  }, [successMessage]);

  const handleDeleteConfirmed = async () => {
    if (!confirmModal) return;
    const { type, item } = confirmModal;
    setDeleting(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      if (type === 'user') {
        await deleteUserByAdmin(item._id);
      } else {
        await deleteJobByAdmin(item._id);
      }

      setConfirmModal(null);
      setSuccessMessage(type === 'user' ? 'User deleted successfully.' : 'Job deleted successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      try {
        await fetchAdminData();
      } catch (err) {
        setErrorMessage(
          err.response?.data?.message || 'The item was deleted, but the dashboard could not refresh.'
        );
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || `Could not delete this ${type}.`);
    } finally {
      setDeleting(false);
      setConfirmModal(null);
    }
  };

  const getRoleTheme = (role) => {
    const themes = {
      Student: {
        row: 'bg-sky-50/45 hover:bg-sky-100/50',
        badge: 'bg-sky-100/90 text-sky-800 border-sky-200',
        avatar: 'bg-sky-100 text-sky-700 border-sky-200',
      },
      Recruiter: {
        row: 'bg-amber-50/45 hover:bg-amber-100/50',
        badge: 'bg-amber-100/90 text-amber-800 border-amber-200',
        avatar: 'bg-amber-100 text-amber-700 border-amber-200',
      },
      Admin: {
        row: 'bg-violet-50/55 hover:bg-violet-100/50',
        badge: 'bg-violet-100/90 text-violet-800 border-violet-200',
        avatar: 'bg-violet-100 text-violet-700 border-violet-200',
      },
    };
    return (
      themes[role] || {
        row: 'bg-slate-50/40 hover:bg-slate-100/50',
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
        avatar: 'bg-slate-100 text-slate-700 border-slate-200',
      }
    );
  };

  const filteredUsers = users.filter((item) => {
    const matchesRole = roleFilter === 'All' || item.role === roleFilter;
    const query = userSearch.trim().toLowerCase();
    const matchesText =
      !query || item.name?.toLowerCase().includes(query) || item.email?.toLowerCase().includes(query);
    return matchesRole && matchesText;
  });

  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      card: 'bg-gradient-to-br from-indigo-50/95 via-white to-indigo-100/65 border-indigo-200/80',
      iconBox: 'bg-indigo-100 text-indigo-600 ring-1 ring-indigo-200/80',
      labelColor: 'text-indigo-700/80',
    },
    {
      label: 'Students',
      value: stats.totalStudents,
      icon: GraduationCap,
      card: 'bg-gradient-to-br from-sky-50/95 via-white to-cyan-100/65 border-sky-200/80',
      iconBox: 'bg-sky-100 text-sky-600 ring-1 ring-sky-200/80',
      labelColor: 'text-sky-700/80',
    },
    {
      label: 'Recruiters',
      value: stats.totalRecruiters,
      icon: Building2,
      card: 'bg-gradient-to-br from-amber-50/95 via-white to-orange-100/65 border-amber-200/80',
      iconBox: 'bg-amber-100 text-amber-600 ring-1 ring-amber-200/80',
      labelColor: 'text-amber-800/80',
    },
    {
      label: 'Active Jobs',
      value: stats.totalJobs,
      icon: Briefcase,
      card: 'bg-gradient-to-br from-emerald-50/95 via-white to-teal-100/65 border-emerald-200/80',
      iconBox: 'bg-emerald-100 text-emerald-600 ring-1 ring-emerald-200/80',
      labelColor: 'text-emerald-800/80',
    },
    {
      label: 'Total Applications',
      value: stats.totalApplications,
      icon: ClipboardList,
      card: 'bg-gradient-to-br from-violet-50/95 via-white to-purple-100/65 border-violet-200/80',
      iconBox: 'bg-violet-100 text-violet-600 ring-1 ring-violet-200/80',
      labelColor: 'text-violet-800/80',
    },
  ];

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#f6f7ff] via-[#f7fbff] to-[#fdf8f0]">
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
              <p className="text-sm text-slate-500">
                Review platform activity, manage users, and moderate job postings.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold bg-gradient-to-r from-indigo-50 to-sky-50 text-indigo-700 border border-indigo-200/80 px-3.5 py-1.5 rounded-full shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              System Governance
            </span>
          </div>

          {/* Tinted Overview Cards */}
          <section aria-label="Platform overview" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statCards.map(({ label, value, icon: Icon, card, iconBox, labelColor }) => (
              <div
                key={label}
                className={`${card} p-5 rounded-2xl border shadow-xs flex items-center gap-4 transition-transform hover:-translate-y-0.5`}
              >
                <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${iconBox}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${labelColor}`}>{label}</p>
                  <p className="text-2xl font-bold text-slate-900">{value}</p>
                </div>
              </div>
            ))}
          </section>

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

          {/* Role-Color-Coded User Management Section */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#fafbff] via-[#f6f8fd] to-[#f1f4fb] rounded-2xl shadow-sm border border-indigo-200/80">
            <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

            <div className="px-6 py-4 border-b border-indigo-100/90 bg-gradient-to-r from-indigo-100/55 via-[#f8f9ff] to-amber-100/45 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                  User Management ({filteredUsers.length})
                </h2>
                <div className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-sky-100/90 text-sky-800 border border-sky-200">
                    Student
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 border border-amber-200">
                    Recruiter
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-violet-100/90 text-violet-800 border border-violet-200">
                    Admin
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-indigo-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    aria-label="Search users"
                    className="pl-9 pr-3 py-1.5 text-sm bg-white/90 border border-indigo-200/85 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value)}
                  aria-label="Filter users by role"
                  className="bg-white/90 border border-indigo-200/85 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition cursor-pointer"
                >
                  <option value="All">All Roles</option>
                  <option value="Student">Students</option>
                  <option value="Recruiter">Recruiters</option>
                  <option value="Admin">Admins</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-indigo-50/75 border-b border-indigo-100/90 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 font-semibold">Name</th>
                    <th className="py-3.5 px-6 font-semibold">Email</th>
                    <th className="py-3.5 px-6 font-semibold">Role</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/90">
                  {filteredUsers.map((item) => {
                    const theme = getRoleTheme(item.role);
                    const initial = (item.name || item.email || 'U').charAt(0).toUpperCase();
                    return (
                      <tr key={item._id} className={`${theme.row} transition-colors`}>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-7 h-7 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 ${theme.avatar}`}
                            >
                              {initial}
                            </span>
                            <span className="font-semibold text-slate-800">{item.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-slate-600">{item.email}</td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${theme.badge}`}
                          >
                            {item.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {item._id !== user?.id && (
                            <button
                              type="button"
                              onClick={() => setConfirmModal({ type: 'user', item })}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-white/90 hover:bg-rose-50 border border-rose-200/90 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-10 text-center text-slate-500 bg-[#fcfdff]/70">
                        No matching users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Job Moderation Section */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#f7fbff] via-[#f2f8fe] to-[#e9f2fc] rounded-2xl shadow-sm border border-sky-200/80">
            <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-emerald-400 to-indigo-500" />

            <div className="px-6 py-4 border-b border-sky-100/90 bg-gradient-to-r from-sky-100/55 via-[#f6faff] to-emerald-100/45 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Job Moderation ({jobs.length})
              </h2>
              <span className="text-xs font-medium text-slate-500">
                {jobs.length} {jobs.length === 1 ? 'listing' : 'listings'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-sky-50/75 border-b border-sky-100/90 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6 font-semibold">Job Title</th>
                    <th className="py-3.5 px-6 font-semibold">Recruiter</th>
                    <th className="py-3.5 px-6 font-semibold">Location</th>
                    <th className="py-3.5 px-6 font-semibold">Type</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100/70">
                  {jobs.map((item) => {
                    const isInternship = item.type?.toLowerCase() === 'internship';
                    return (
                      <tr key={item._id} className="hover:bg-sky-50/60 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-800">{item.title}</td>
                        <td className="py-3.5 px-6 text-slate-600">
                          {item.recruiter?.name || '—'}
                          {item.recruiter?.email && (
                            <span className="block text-xs text-slate-400">{item.recruiter.email}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-slate-600">{item.location || '—'}</td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                              isInternship
                                ? 'bg-amber-100/90 text-amber-800 border-amber-200'
                                : 'bg-emerald-100/90 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {item.type || '—'}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => setConfirmModal({ type: 'job', item })}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-white/90 hover:bg-rose-50 border border-rose-200/90 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!loading && jobs.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-500 bg-[#fcfdff]/70">
                        No job postings available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      <ConfirmDangerModal
        isOpen={Boolean(confirmModal)}
        title={confirmModal?.type === 'user' ? 'Delete User?' : 'Delete Job Posting?'}
        message={
          confirmModal?.type === 'user'
            ? 'Are you sure you want to delete this user and their associated records? This action cannot be undone.'
            : 'Are you sure you want to delete this job posting and its applications? This action cannot be undone.'
        }
        confirmText="Yes, Delete"
        cancelText="No"
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmModal(null)}
        loading={deleting}
      />
    </>
  );
}