
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ClipboardList,
  MapPin,
  Clock,
  LogOut,
  PlusCircle,
  RefreshCw
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);

  const fetchComplaints = async () => {
    try {
      setLoadingComplaints(true);

      const response = await api.get('/complaints/my');

      const data = response.data;
      const complaintList = Array.isArray(data)
        ? data
        : data.complaints || data.data || [];

      setComplaints(complaintList);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load complaints'
      );
    } finally {
      setLoadingComplaints(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="auth-brand">
          <ShieldCheck size={30} />
          <span>CivicPulse</span>
        </Link>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <span className="section-label">CITIZEN PORTAL</span>

        <h1>Welcome to CivicPulse!</h1>

        <p className="dashboard-description">
          Hello, {user?.fullName || 'Citizen'}! Report civic issues
          and follow their progress.
        </p>

        <div className="dashboard-user">
          <strong>Account Information</strong>
          <p>Role: {user?.role || 'CITIZEN'}</p>
          <p>Email: {user?.email}</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/report" className="dashboard-action-button">
            <PlusCircle size={19} />
            Report an Issue
          </Link>

          <button
            className="refresh-button"
            onClick={fetchComplaints}
            disabled={loadingComplaints}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <section className="complaints-section">
          <div className="complaints-heading">
            <div>
              <h2>My Complaints</h2>
              <p>Track the civic issues you have reported.</p>
            </div>

            <span className="complaint-count">
              {complaints.length} Total
            </span>
          </div>

          {loadingComplaints ? (
            <p className="empty-complaints">Loading your complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="empty-complaints">
              <ClipboardList size={38} />
              <h3>No complaints yet</h3>
              <p>Report your first civic issue to get started.</p>
              <Link to="/report" className="dashboard-action-button">
                Report an Issue
              </Link>
            </div>
          ) : (
            <div className="complaint-list">
              {complaints.map((complaint) => (
                <article className="complaint-item" key={complaint._id}>
                  <div>
                    <Link
  to={`/complaints/${complaint._id}`}
  className="complaint-reference complaint-details-link"
>
  {complaint.complaintId}
</Link>

<Link
  to={`/complaints/${complaint._id}`}
  className="complaint-title-link"
>
  <h3>{complaint.title}</h3>
</Link>

                    <p>
                      {complaint.category?.replaceAll('_', ' ')}
                    </p>

                    <span className="complaint-location">
                      <MapPin size={14} />
                      {complaint.location?.address || 'Location provided'}
                    </span>
                  </div>

                  <div className="complaint-status-area">
                    <span className={`status-badge ${complaint.status?.toLowerCase()}`}>
                      {complaint.status?.replaceAll('_', ' ')}
                    </span>

                    <span className="complaint-date">
                      <Clock size={13} />
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
