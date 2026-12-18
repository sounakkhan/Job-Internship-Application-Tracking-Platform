import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Briefcase, LayoutDashboard, LogOut, ShieldCheck, UserCheck } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
      isActive
        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs shadow-indigo-200/80'
        : 'bg-white/75 text-slate-700 hover:text-indigo-700 hover:bg-white border border-indigo-200/75'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#eef1ff]/95 via-[#f2f8ff]/95 to-[#fff9ed]/95 backdrop-blur-md border-b border-indigo-200/80 shadow-2xs">
      {/* Subtle Top Gradient Accent Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex justify-between items-center gap-1.5 sm:gap-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-sky-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200 group-hover:scale-105 transition-transform">
            <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span className="hidden xs:inline sm:inline text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent whitespace-nowrap">
            Skill<span className="text-indigo-600">Sync</span>
          </span>
        </Link>

        {/* Links & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {user?.role === 'Student' && (
            <>
              <NavLink to="/jobs" className={navLinkClass}>
                <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Find Your IT Jobs</span>
              </NavLink>
              <NavLink to="/student/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Dashboard</span>
              </NavLink>
            </>
          )}

          {user?.role === 'Recruiter' && (
            <NavLink to="/recruiter/dashboard" className={navLinkClass}>
              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Recruiter Panel</span>
            </NavLink>
          )}

          {user?.role === 'Admin' && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Admin Panel</span>
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-2 sm:gap-3 pl-1.5 sm:pl-3 sm:ml-1 border-l border-indigo-200/80 shrink-0">
              <div className="hidden md:flex items-center gap-2.5 bg-white/80 border border-indigo-200/70 px-2.5 py-1 rounded-xl">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-700 border border-indigo-200 font-semibold text-xs flex items-center justify-center">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-800">{user.name}</p>
                  <p className="text-[11px] font-medium text-indigo-600">{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-medium text-rose-600 sm:text-slate-700 hover:text-rose-700 bg-white/85 hover:bg-rose-50/90 border border-indigo-200/75 hover:border-rose-200 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/login"
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-indigo-700 bg-white/75 hover:bg-white border border-indigo-200/75 rounded-xl whitespace-nowrap transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl shadow-sm shadow-indigo-200 whitespace-nowrap transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
