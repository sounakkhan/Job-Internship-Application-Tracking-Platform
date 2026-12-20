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
import CountUp from '../components/CountUp';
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

  const roleBadge = (role) => {
    const styles = {
      Student: 'bg-sky-50 text-sky-700 border-sky-200',
      Recruiter: 'bg-amber-50 text-amber-700 border-amber-200',
      Admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };
    return styles[role] || 'bg-slate-50 text-slate-700 border-slate-200';
  };

  const filteredUsers = users.filter((item) => {
    const matchesRole = roleFilter === 'All' || item.role === roleFilter;
    const query = userSearch.trim().toLowerCase();
    const matchesText =
      !query || item.name?.toLowerCase().includes(query) || item.email?.toLowerCase().includes(query);
    return matchesRole && matchesText;
  });

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Students', value: stats.totalStudents, icon: GraduationCap, color: 'bg-sky-50 text-sky-600' },
    { label: 'Recruiters', value: stats.totalRecruiters, icon: Building2, color: 'bg-amber-50 text-amber-600' },
    { label: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Applications', value: stats.totalApplications, icon: ClipboardList, color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-500">
              Review platform activity, manage users, and moderate job postings.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            System Governance
          </span>
        </div>

        <section aria-label="Platform overview" className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-900"><CountUp value={value} /></p>
              </div>
            </div>
          ))}
        </section>

        {successMessage && (
          <div role="status" className="animate-pop px-4 py-3 rounded-xl text-sm border bg-emerald-50 text-emerald-700 border-emerald-200">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div role="alert" className="px-4 py-3 rounded-xl text-sm border bg-rose-50 text-rose-700 border-rose-200">
            {errorMessage}
          </div>
        )}

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">User Management ({filteredUsers.length})</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  aria-label="Search users"
                  className="pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                />
              </div>
              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                aria-label="Filter users by role"
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-indigo-500"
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
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6 font-semibold">Name</th>
                  <th className="py-3.5 px-6 font-semibold">Email</th>
                  <th className="py-3.5 px-6 font-semibold">Role</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-800">{item.name}</td>
                    <td className="py-3.5 px-6 text-slate-600">{item.email}</td>
                    <td className="py-3.5 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${roleBadge(item.role)}`}>
                        {item.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {item._id !== user?.id && (
                        <button
                          type="button"
                          onClick={() => setConfirmModal({ type: 'user', item })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && filteredUsers.length === 0 && (
                  <tr><td colSpan="4" className="py-10 text-center text-slate-400">No matching users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Job Moderation ({jobs.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6 font-semibold">Job Title</th>
                  <th className="py-3.5 px-6 font-semibold">Recruiter</th>
                  <th className="py-3.5 px-6 font-semibold">Location</th>
                  <th className="py-3.5 px-6 font-semibold">Type</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-800">{item.title}</td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {item.recruiter?.name || '—'}
                      {item.recruiter?.email && <span className="block text-xs text-slate-400">{item.recruiter.email}</span>}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">{item.location || '—'}</td>
                    <td className="py-3.5 px-6 text-slate-600">{item.type || '—'}</td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmModal({ type: 'job', item })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && jobs.length === 0 && (
                  <tr><td colSpan="5" className="py-10 text-center text-slate-400">No job postings available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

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
