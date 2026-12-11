
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ClipboardList, RefreshCw, LogOut, MapPin } from 'lucide-react';

const WorkerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/worker/assignments');
      setAssignments(response.data.assignments || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load assignments'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.patch(`/worker/assignments/${id}/status`, {
        status,
        remarks: `Worker updated complaint status to ${status}`
      });

      toast.success('Complaint status updated');
      fetchAssignments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Status update failed'
      );
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="brand">CivicPulse</Link>
        <div>
          <span>WORKER PORTAL</span>
          <button onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <main className="dashboard-container">
        <section className="dashboard-welcome">
          <h1>Welcome, {user?.fullName}!</h1>
          <p>View your assigned civic issues and update their progress.</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Email:</strong> {user?.email}</p>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2><ClipboardList size={21} /> My Assignments</h2>
              <p>Complaints assigned to you by the municipal admin.</p>
            </div>

            <button onClick={fetchAssignments}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading assignments...</p>
          ) : assignments.length === 0 ? (
            <div className="empty-state">
              <h3>No assignments yet</h3>
              <p>New complaints assigned to you will appear here.</p>
            </div>
          ) : (
            <div className="complaints-grid">
              {assignments.map((complaint) => (
                <article className="complaint-card" key={complaint._id}>
                  <div className="complaint-card-top">
                    <span>{complaint.complaintId}</span>
                    <span className={`status-badge ${complaint.status?.toLowerCase()}`}>
                      {complaint.status?.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <h3>{complaint.title}</h3>
                  <p>{complaint.description}</p>

                  <p><strong>Category:</strong> {complaint.category}</p>
                  <p>
                    <MapPin size={15} />
                    {complaint.location?.address || 'Location not provided'}
                  </p>
                  <p><strong>Department:</strong> {complaint.assignedDepartment}</p>

                  {complaint.status === 'ASSIGNED' && (
                    <button onClick={() => handleStatusUpdate(complaint._id, 'IN_PROGRESS')}>
                      Start Work
                    </button>
                  )}

                  {complaint.status === 'IN_PROGRESS' && (
                    <button onClick={() => handleStatusUpdate(complaint._id, 'RESOLUTION_SUBMITTED')}>
                      Submit Resolution
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default WorkerDashboard;
