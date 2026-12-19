import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Briefcase, LayoutDashboard, LogOut, ShieldCheck, UserCheck } from "lucide-react";

const ROUTE_THEMES = {
  landing: {
    header: "bg-[#050c18]/85 border-sky-400/20 text-slate-100",
    logoBox: "from-sky-400 to-cyan-500 text-[#041021] shadow-sky-950/60",
    brandText: "text-white",
    brandAccent: "text-sky-300",
    linkIdle: "text-sky-100/75 hover:text-white hover:bg-sky-500/12",
    linkActive: "bg-sky-500/20 text-sky-200 border border-sky-400/35",
    divider: "border-sky-400/20",
    avatar: "bg-sky-500/20 text-sky-200 border border-sky-400/35",
    userName: "text-white",
    userRole: "text-sky-200/70",
    logoutBtn: "text-sky-100 hover:text-rose-200 bg-white/5 hover:bg-rose-500/20 border border-sky-400/20",
    loginLink: "text-sky-100 hover:text-white hover:bg-white/5",
    ctaBtn: "bg-white text-[#050e1d] hover:bg-sky-50 shadow-sky-950/60",
  },
  jobs: {
    header: "bg-[#100b1f]/90 border-violet-500/25 text-violet-50",
    logoBox: "from-violet-600 to-indigo-500 text-white shadow-violet-950/60",
    brandText: "text-white",
    brandAccent: "text-violet-300",
    linkIdle: "text-violet-200/75 hover:text-white hover:bg-violet-500/15",
    linkActive: "bg-violet-600/30 text-violet-100 border border-violet-400/40",
    divider: "border-violet-500/25",
    avatar: "bg-violet-600/30 text-violet-100 border border-violet-400/35",
    userName: "text-white",
    userRole: "text-violet-300/75",
    logoutBtn: "text-violet-100 hover:text-rose-200 bg-white/5 hover:bg-rose-500/20 border border-violet-500/25",
    loginLink: "text-violet-100 hover:text-white hover:bg-white/5",
    ctaBtn: "bg-violet-600 text-white hover:bg-violet-500 shadow-violet-950/60",
  },
  student: {
    header: "bg-[#120f0d]/90 border-stone-800 text-stone-100",
    logoBox: "from-orange-500 to-amber-500 text-stone-950 shadow-orange-950/60",
    brandText: "text-white",
    brandAccent: "text-orange-400",
    linkIdle: "text-stone-300 hover:text-white hover:bg-stone-800/70",
    linkActive: "bg-orange-500/20 text-orange-200 border border-orange-500/35",
    divider: "border-stone-800",
    avatar: "bg-orange-500/20 text-orange-200 border border-orange-500/35",
    userName: "text-white",
    userRole: "text-stone-400",
    logoutBtn: "text-stone-200 hover:text-rose-200 bg-stone-800/70 hover:bg-rose-500/20 border border-stone-700",
    loginLink: "text-stone-200 hover:text-white hover:bg-stone-800/70",
    ctaBtn: "bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 hover:from-orange-400 hover:to-amber-400 shadow-orange-950/60",
  },
  recruiter: {
    header: "bg-[#0a1b29]/90 border-cyan-500/25 text-slate-100",
    logoBox: "from-cyan-400 to-sky-500 text-slate-950 shadow-cyan-950/60",
    brandText: "text-white",
    brandAccent: "text-cyan-300",
    linkIdle: "text-slate-300 hover:text-white hover:bg-cyan-500/10",
    linkActive: "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40",
    divider: "border-cyan-500/25",
    avatar: "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35",
    userName: "text-white",
    userRole: "text-slate-400",
    logoutBtn: "text-slate-200 hover:text-rose-200 bg-white/5 hover:bg-rose-500/20 border border-cyan-500/25",
    loginLink: "text-slate-200 hover:text-white hover:bg-white/5",
    ctaBtn: "bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-cyan-950/60",
  },
  light: {
    header: "bg-white/85 border-slate-200/80 text-slate-900",
    logoBox: "from-indigo-600 to-violet-600 text-white shadow-indigo-200",
    brandText: "from-slate-900 to-slate-700 bg-gradient-to-r bg-clip-text text-transparent",
    brandAccent: "text-indigo-600",
    linkIdle: "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70",
    linkActive: "bg-indigo-50 text-indigo-600 border border-indigo-200/70",
    divider: "border-slate-200",
    avatar: "bg-indigo-100 text-indigo-700 border border-indigo-200",
    userName: "text-slate-800",
    userRole: "text-slate-500",
    logoutBtn: "text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 border border-slate-200",
    loginLink: "text-slate-700 hover:text-indigo-600 hover:bg-slate-100/70",
    ctaBtn: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200",
  },
};

function getThemeKey(pathname) {
  if (pathname === "/") return "landing";
  if (pathname.startsWith("/jobs")) return "jobs";
  if (pathname.startsWith("/student")) return "student";
  if (pathname.startsWith("/recruiter")) return "recruiter";
  return "light";
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const theme = ROUTE_THEMES[getThemeKey(pathname)];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? theme.linkActive : theme.linkIdle
    }`;

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${theme.header}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform ${theme.logoBox}`}
          >
            <Briefcase className="w-5 h-5" />
          </div>
          <span className={`text-xl font-bold tracking-tight ${theme.brandText}`}>
            Skill<span className={theme.brandAccent}>Sync</span>
          </span>
        </Link>

        {/* Links & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === "Student" && (
            <>
<<<<<<< HEAD
              <NavLink to="/IT jobs" className={navLinkClass}>
                <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
=======
              <NavLink to="/jobs" className={navLinkClass}>
                <Briefcase className="w-4 h-4" />
>>>>>>> b08dcb3 (new frontend)
                <span>Find Jobs</span>
              </NavLink>
              <NavLink to="/student/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NavLink>
            </>
          )}

          {user?.role === "Recruiter" && (
            <NavLink to="/recruiter/dashboard" className={navLinkClass}>
              <UserCheck className="w-4 h-4" />
              <span>Recruiter Panel</span>
            </NavLink>
          )}

          {user?.role === "Admin" && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Panel</span>
            </NavLink>
          )}

          {user ? (
            <div className={`flex items-center gap-3 pl-3 ml-1 border-l ${theme.divider}`}>
              <div className="hidden sm:flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full font-semibold text-xs flex items-center justify-center ${theme.avatar}`}
                >
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="leading-tight">
                  <p className={`text-xs font-semibold ${theme.userName}`}>{user.name}</p>
                  <p className={`text-[11px] ${theme.userRole}`}>{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${theme.logoutBtn}`}
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${theme.loginLink}`}
              >
                Login
              </Link>
              <Link
                to="/register"
                className={`px-4 py-2 text-sm font-medium rounded-lg shadow-sm transition-all ${theme.ctaBtn}`}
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
