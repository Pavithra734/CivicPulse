
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowLeft,
  MapPin,
  Clock,
  CheckCircle,
  RotateCcw,
  FileText
} from 'lucide-react';

import api from '../services/api';
import toast from 'react-hot-toast';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);

      const [complaintResponse, historyResponse] = await Promise.all([
        api.get(`/complaints/${id}`),
        api.get(`/complaints/${id}/history`)
      ]);

      const complaintData = complaintResponse.data;
      const historyData = historyResponse.data;

      setComplaint(
        complaintData.complaint ||
        complaintData.data ||
        complaintData
      );

      setHistory(
        Array.isArray(historyData)
          ? historyData
          : historyData.history || historyData.data || []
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

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleResolution = async (action) => {
    try {
      setActionLoading(true);

      const endpoint = action === 'confirm'
        ? `/citizen/complaints/${id}/confirm`
        : `/citizen/complaints/${id}/reopen`;

      await api.patch(endpoint);

      toast.success(
        action === 'confirm'
          ? 'Complaint marked as resolved!'
          : 'Complaint reopened successfully!'
      );

      await fetchDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to update complaint status'
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="details-message">Loading complaint details...</div>;
  }

  if (!complaint) {
    return (
      <div className="details-message">
        <h2>Complaint not found</h2>
        <Link to="/dashboard">Return to Dashboard</Link>
      </div>
    );
  }

  const status = complaint.status || 'SUBMITTED';

  return (
    <div className="details-page">
      <header className="dashboard-header">
        <Link to="/" className="auth-brand">
          <ShieldCheck size={30} />
          <span>CivicPulse</span>
        </Link>

        <Link to="/dashboard" className="report-back">
          <ArrowLeft size={17} />
          Dashboard
        </Link>
      </header>

      <main className="details-container">
        <span className="section-label">CITIZEN PORTAL</span>

        <h1>Complaint Details</h1>
        <p className="details-subtitle">
          View your reported issue and follow its progress.
        </p>

        <section className="details-card">
          <div className="details-card-top">
            <div>
              <span className="complaint-reference">
                {complaint.complaintId}
              </span>
              <h2>{complaint.title}</h2>
            </div>

            <span className={`status-badge ${status.toLowerCase()}`}>
              {status.replaceAll('_', ' ')}
            </span>
          </div>

          <div className="details-divider" />

          <div className="details-field">
            <span>Category</span>
            <strong>{complaint.category?.replaceAll('_', ' ')}</strong>
          </div>

          <div className="details-field">
            <span>Description</span>
            <p>{complaint.description}</p>
          </div>

          <div className="details-field">
            <span>Location</span>
            <p className="details-location">
              <MapPin size={16} />
              {complaint.location?.address || 'No address provided'}
            </p>
          </div>

          <div className="details-field">
            <span>Reported On</span>
            <p>
              {complaint.createdAt
                ? new Date(complaint.createdAt).toLocaleString()
                : 'Not available'}
            </p>
          </div>

          {complaint.assignedDepartment && (
            <div className="details-field">
              <span>Assigned Department</span>
              <strong>{complaint.assignedDepartment}</strong>
            </div>
          )}

          {status === 'RESOLUTION_SUBMITTED' && (
            <div className="resolution-actions">
              <h3>Is this issue fixed?</h3>
              <p>Please check the reported issue before confirming.</p>

              <button
                className="confirm-button"
                disabled={actionLoading}
                onClick={() => handleResolution('confirm')}
              >
                <CheckCircle size={17} />
                {actionLoading ? 'Please wait...' : 'Confirm Resolution'}
              </button>

              <button
                className="reopen-button"
                disabled={actionLoading}
                onClick={() => handleResolution('reopen')}
              >
                <RotateCcw size={17} />
                Reopen Complaint
              </button>
            </div>
          )}
        </section>

        <section className="history-card">
          <div className="history-heading">
            <Clock size={21} />
            <h2>Status History</h2>
          </div>

          {history.length === 0 ? (
            <p className="history-empty">No status updates available yet.</p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div className="history-item" key={item._id}>
                  <div className="history-dot" />

                  <div>
                    <strong>
                      {item.newStatus?.replaceAll('_', ' ')}
                    </strong>

                    {item.remarks && <p>{item.remarks}</p>}

                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <Link to="/dashboard" className="details-dashboard-link">
          <ArrowLeft size={16} />
          Back to My Complaints
        </Link>
      </main>
    </div>
  );
};

export default ComplaintDetails;
