
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  RefreshCw,
  ClipboardList,
  UserCheck
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const departments = [
  'Roads & Infrastructure',
  'Sanitation',
  'Street Lighting',
  'Water Supply',
  'Drainage'
];

const AdminComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [workers, setWorkers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');

  const [workerId, setWorkerId] = useState('');
  const [department, setDepartment] = useState('');

  const fetchComplaint = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get(`/complaints/admin/${id}`);

      setComplaint(response.data.complaint);
      setHistory(response.data.history || []);
      setStatus(response.data.complaint.status);

      setWorkerId(
        response.data.complaint.assignedWorker?._id || ''
      );

      setDepartment(
        response.data.complaint.assignedDepartment || ''
      );

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load complaint details'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchWorkers = useCallback(async () => {
    try {
      const response = await api.get('/worker/available');
      setWorkers(response.data.workers || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load available workers'
      );
    }
  }, []);

  useEffect(() => {
    fetchComplaint();
    fetchWorkers();
  }, [fetchComplaint, fetchWorkers]);

  const handleStatusUpdate = async (event) => {
    event.preventDefault();

    try {
      setUpdating(true);

      await api.patch(`/complaints/${id}/status`, {
        status,
        remarks: remarks.trim() || 'Status updated by admin.'
      });

      toast.success('Complaint status updated successfully');
      setRemarks('');

      await fetchComplaint();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to update complaint status'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignWorker = async (event) => {
    event.preventDefault();

    if (!workerId || !department) {
      toast.error('Please select a worker and department');
      return;
    }

    try {
      setAssigning(true);

      await api.patch(`/complaints/${id}/assign`, {
        workerId,
        department
      });

      toast.success('Complaint assigned successfully');

      await fetchComplaint();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to assign complaint'
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="admin-detail-loading">
        Loading complaint details...
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="admin-detail-loading">
        <h2>Complaint not found</h2>
        <Link to="/admin/dashboard">
          Back to Admin Dashboard
        </Link>
      </div>
    );
  }

  const canAssign = ['APPROVED', 'ASSIGNED'].includes(
    complaint.status
  );

  return (
    <div className="admin-page">

      <header className="dashboard-header">
        <Link to="/" className="auth-brand">
          <ShieldCheck size={30} />
          <span>CivicPulse Admin</span>
        </Link>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="admin-detail-content">

        <Link to="/admin/dashboard" className="admin-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="admin-detail-heading">
          <div>
            <span className="section-label">
              COMPLAINT MANAGEMENT
            </span>

            <h1>Complaint Details</h1>
            <p>{complaint.complaintId}</p>
          </div>

          <span className={`status-badge ${complaint.status.toLowerCase()}`}>
            {complaint.status.replaceAll('_', ' ')}
          </span>
        </div>

        <div className="admin-detail-grid">

          {/* Complaint Information */}

          <section className="admin-detail-card">
            <h2>Complaint Information</h2>

            <h3>{complaint.title}</h3>

            <p className="admin-detail-description">
              {complaint.description}
            </p>

            <div className="admin-detail-item">
              <ClipboardList size={18} />
              <div>
                <span>Category</span>
                <strong>
                  {complaint.category.replaceAll('_', ' ')}
                </strong>
              </div>
            </div>

            <div className="admin-detail-item">
              <MapPin size={18} />
              <div>
                <span>Location</span>
                <strong>
                  {complaint.location?.address || 'Not provided'}
                </strong>
              </div>
            </div>

            <div className="admin-detail-item">
              <Calendar size={18} />
              <div>
                <span>Reported On</span>
                <strong>
                  {new Date(complaint.createdAt).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="admin-detail-item">
              <User size={18} />
              <div>
                <span>Reported By</span>
                <strong>
                  {complaint.reportedBy?.fullName || 'Citizen'}
                </strong>
                <small>{complaint.reportedBy?.email}</small>
              </div>
            </div>

            <div className="admin-detail-item">
              <UserCheck size={18} />
              <div>
                <span>Assigned Worker</span>
                <strong>
                  {complaint.assignedWorker?.fullName || 'Not assigned'}
                </strong>
                {complaint.assignedWorker?.email && (
                  <small>{complaint.assignedWorker.email}</small>
                )}
              </div>
            </div>

            <div className="admin-detail-item">
              <ClipboardList size={18} />
              <div>
                <span>Department</span>
                <strong>
                  {complaint.assignedDepartment || 'Not assigned'}
                </strong>
              </div>
            </div>

          </section>

          {/* Status Update */}

          <section className="admin-detail-card">
            <h2>Update Complaint Status</h2>

            <form onSubmit={handleStatusUpdate}>

              <label htmlFor="complaintStatus">
                New Status
              </label>

              <select
                id="complaintStatus"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="NEEDS_INFO">Needs Information</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLUTION_SUBMITTED">
                  Resolution Submitted
                </option>
                <option value="RESOLVED">Resolved</option>
                <option value="REOPENED">Reopened</option>
              </select>

              <label htmlFor="adminRemarks">
                Remarks
              </label>

              <textarea
                id="adminRemarks"
                rows="4"
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Enter your remarks about this update..."
              />

              <button
                type="submit"
                className="admin-update-button"
                disabled={updating || status === complaint.status}
              >
                <RefreshCw size={16} />
                {updating ? 'Updating...' : 'Update Status'}
              </button>

            </form>
          </section>

          {/* Worker Assignment */}

          <section className="admin-detail-card admin-assignment-card">
            <h2>Assign Field Worker</h2>

            {!canAssign ? (
              <p className="admin-assignment-message">
                This complaint must be approved before it can be assigned.
                Current status: {complaint.status.replaceAll('_', ' ')}.
              </p>
            ) : (
              <form onSubmit={handleAssignWorker}>

                <label htmlFor="workerSelect">
                  Select Field Worker
                </label>

                <select
                  id="workerSelect"
                  value={workerId}
                  onChange={(event) => setWorkerId(event.target.value)}
                  required
                >
                  <option value="">Choose a worker</option>

                  {workers.map((worker) => (
                    <option key={worker._id} value={worker._id}>
                      {worker.fullName} ({worker.email})
                    </option>
                  ))}
                </select>

                {workers.length === 0 && (
                  <small>No active workers available.</small>
                )}

                <label htmlFor="departmentSelect">
                  Select Department
                </label>

                <select
                  id="departmentSelect"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  required
                >
                  <option value="">Choose a department</option>

                  {departments.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="admin-update-button"
                  disabled={
                    assigning ||
                    workers.length === 0 ||
                    !workerId ||
                    !department
                  }
                >
                  <UserCheck size={17} />
                  {assigning
                    ? 'Assigning...'
                    : complaint.assignedWorker
                      ? 'Reassign Worker'
                      : 'Assign Worker'}
                </button>

              </form>
            )}
          </section>

        </div>

        {/* Status History */}

        <section className="admin-detail-card admin-history-card">
          <h2>Status History</h2>

          {history.length === 0 ? (
            <p>No status history available.</p>
          ) : (
            <div className="admin-history-list">

              {history.map((item) => (
                <div className="admin-history-item" key={item._id}>
                  <span className="admin-history-dot" />

                  <div>
                    <strong>
                      {item.newStatus.replaceAll('_', ' ')}
                    </strong>

                    <p>
                      {item.remarks || 'Status updated'}
                    </p>

                    <small>
                      {new Date(item.createdAt).toLocaleString()}
                    </small>
                  </div>
                </div>
              ))}

            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default AdminComplaintDetails;
