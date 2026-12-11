
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Eye
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);

      // Admin endpoint to retrieve all complaints
      const response = await api.get('/complaints/admin/all');

      const data = response.data;

      const complaintList = Array.isArray(data)
        ? data
        : data.complaints || data.data || [];

      setComplaints(complaintList);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load complaints'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingId(id);

      await api.patch(`/complaints/${id}/status`, {
        status,
        remarks:
          status === 'APPROVED'
            ? 'Complaint reviewed and approved by admin.'
            : 'Complaint reviewed and rejected by admin.'
      });

      toast.success(
        status === 'APPROVED'
          ? 'Complaint approved successfully'
          : 'Complaint rejected successfully'
      );

      await fetchComplaints();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to update complaint status'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const filteredComplaints = complaints.filter((complaint) => {
    const matchesStatus =
      filter === 'ALL' || complaint.status === filter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      complaint.title?.toLowerCase().includes(searchText) ||
      complaint.complaintId?.toLowerCase().includes(searchText) ||
      complaint.category?.toLowerCase().includes(searchText);

    return matchesStatus && matchesSearch;
  });

  const pendingCount = complaints.filter(
    (item) =>
      item.status === 'SUBMITTED' ||
      item.status === 'UNDER_REVIEW'
  ).length;

  const approvedCount = complaints.filter(
    (item) =>
      item.status === 'APPROVED' ||
      item.status === 'ASSIGNED'
  ).length;

  const inProgressCount = complaints.filter(
    (item) => item.status === 'IN_PROGRESS'
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === 'RESOLVED'
  ).length;

  return (
    <div className="admin-page">
      <header className="dashboard-header">
        <Link to="/" className="auth-brand">
          <ShieldCheck size={30} />
          <span>CivicPulse Admin</span>
        </Link>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="admin-content">
        <span className="section-label">ADMINISTRATION PORTAL</span>

        <h1>Admin Dashboard</h1>

        

        <p className="admin-description">
          Welcome, {user?.fullName || 'Administrator'}.
          Review complaints and monitor civic issue resolution.
        </p>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <ClipboardList size={23} />
            <span>Total Complaints</span>
            <strong>{complaints.length}</strong>
          </div>

          <div className="admin-stat-card pending-stat">
            <Clock size={23} />
            <span>Pending Review</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="admin-stat-card approved-stat">
            <CheckCircle size={23} />
            <span>Approved / Assigned</span>
            <strong>{approvedCount}</strong>
          </div>

          <div className="admin-stat-card progress-stat">
            <RefreshCw size={23} />
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
          </div>

          <div className="admin-stat-card resolved-stat">
            <CheckCircle size={23} />
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
          </div>
        </section>

        <section className="admin-complaints">
          <div className="admin-section-heading">
            <div>
              <h2>Manage Complaints</h2>
              <p>Review and update reported civic issues.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchComplaints}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="admin-filters">
            <div className="admin-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search by title, reference or category"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">All Complaints</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLUTION_SUBMITTED">Resolution Submitted</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REJECTED">Rejected</option>
              <option value="NEEDS_INFO">Needs Information</option>
              <option value="REOPENED">Reopened</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-empty">
              Loading complaints...
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="admin-empty">
              <ClipboardList size={40} />
              <h3>No complaints found</h3>
              <p>There are no complaints matching your search.</p>
            </div>
          ) : (
            <div className="admin-complaint-list">
              {filteredComplaints.map((complaint) => (
                <article
                  className="admin-complaint-card"
                  key={complaint._id}
                >
                  <div className="admin-complaint-info">
                    <span className="complaint-reference">
                      {complaint.complaintId}
                    </span>

                    <h3>{complaint.title}</h3>

                    <p>
                      {complaint.category?.replaceAll('_', ' ')}
                    </p>

                    <span className="admin-location">
                      {complaint.location?.address || 'Location not provided'}
                    </span>

                    <span className="admin-reporter">
                      Reported by:{' '}
                      {complaint.reportedBy?.fullName || 'Citizen'}
                    </span>
                  </div>

                  <div className="admin-complaint-actions">
                    <span
                      className={`status-badge ${complaint.status?.toLowerCase()}`}
                    >
                      {complaint.status?.replaceAll('_', ' ')}
                    </span>

                    <Link
  to={`/admin/complaints/${complaint._id}`}
  className="admin-view-link"
>
                      <Eye size={15} />
                      View
                    </Link>

                    {(
                      complaint.status === 'SUBMITTED' ||
                      complaint.status === 'UNDER_REVIEW'
                    ) && (
                      <div className="admin-review-actions">
                        <button
                          className="admin-approve-button"
                          disabled={updatingId === complaint._id}
                          onClick={() =>
                            handleStatusUpdate(
                              complaint._id,
                              'APPROVED'
                            )
                          }
                        >
                          <CheckCircle size={15} />
                          Approve
                        </button>

                        <button
                          className="admin-reject-button"
                          disabled={updatingId === complaint._id}
                          onClick={() =>
                            handleStatusUpdate(
                              complaint._id,
                              'REJECTED'
                            )
                          }
                        >
                          <XCircle size={15} />
                          Reject
                        </button>
                      </div>
                    )}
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

export default AdminDashboard;
