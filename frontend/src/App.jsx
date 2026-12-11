
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

import Home from './Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ReportComplaint from './pages/ReportComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import AdminDashboard from './pages/AdminDashboard';
import AdminComplaintDetails from './pages/AdminComplaintDetails';
import WorkerDashboard from './pages/WorkerDashboard';

// Protect routes based on login and user role
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading your account...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />

        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Citizen Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Complaint Details */}
          <Route
            path="/admin/complaints/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminComplaintDetails />
              </ProtectedRoute>
            }
          />

          {/* Worker Dashboard */}
          <Route
  path="/worker/dashboard"
  element={
    <ProtectedRoute allowedRoles={['WORKER']}>
      <WorkerDashboard />
    </ProtectedRoute>
  }
/>

          {/* Citizen Report Complaint */}
          <Route
            path="/report"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <ReportComplaint />
              </ProtectedRoute>
            }
          />

          {/* Citizen Complaint Details */}
          <Route
            path="/complaints/:id"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <ComplaintDetails />
              </ProtectedRoute>
            }
          />

          {/* Unknown Routes - Always keep this last */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
