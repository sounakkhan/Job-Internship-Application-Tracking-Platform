import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "./context/AuthContext"
import Navbar from "./components/Navbar"
import PublicOnlyRoute from "./components/PublicOnlyRoute"
import Login from "./pages/Login"
import Register from "./pages/Register"
import ProtectedRoute from "./components/ProtectedRoute"
import JobBoard from "./pages/JobBoard"
import StudentDashboard from "./pages/StudentDashboard"
import RecruiterDashBoard from "./pages/RecruiterDashboard"
import AdminDashboard from "./pages/AdminDashboard"

function HomeRedirect() {
  const { user } = useAuth();
  if (user?.role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'Recruiter') return <Navigate to="/recruiter/dashboard" replace />;
  if (user?.role === 'Student') return <Navigate to="/jobs" replace />;
  return <Navigate to="/login" replace />;
}

function DashboardRedirect() {
  const { user } = useAuth();
  if (user?.role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'Recruiter') return <Navigate to="/recruiter/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
}

function App() {
  

  return (
    <>
    
    <div style={{ background: '#111', color: '#fff', textAlign: 'center', fontSize: '12px', padding: '4px' }}>
      CI/CD Test • Live v2
    </div>
    <Navbar/>
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomeRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />

        <Route
        path="/jobs"
        element={<ProtectedRoute allowedRoles={['Student']}>
          < JobBoard/>
        </ProtectedRoute>
          }
        />
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Student']}>
              <  StudentDashboard/>
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Recruiter']}>
              <RecruiterDashBoard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
    </Routes>
    </>
  )
}

export default App
