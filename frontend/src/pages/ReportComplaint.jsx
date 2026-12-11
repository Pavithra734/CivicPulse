
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowLeft,
  MapPin,
  FileText,
  Tag,
  Send
} from 'lucide-react';

import api from '../services/api';
import toast from 'react-hot-toast';

const ReportComplaint = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    address: '',
    longitude: '',
    latitude: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const longitude = Number(formData.longitude);
    const latitude = Number(formData.latitude);

    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      toast.error('Enter valid longitude and latitude');
      return;
    }

    try {
      setLoading(true);

      await api.post('/complaints', {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
          address: formData.address
        }
      });

      toast.success('Complaint submitted successfully!');
      navigate('/dashboard');

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to submit complaint. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page">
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

      <main className="report-container">
        <span className="section-label">CITIZEN PORTAL</span>

        <h1>Report a Civic Issue</h1>

        <p className="report-subtitle">
          Tell us about the problem in your area. Your report
          will help improve your community.
        </p>

        <form className="report-form" onSubmit={handleSubmit}>
          <div className="report-form-heading">
            <FileText size={22} />
            <h2>Complaint Details</h2>
          </div>

          <label>Issue Title</label>
          <input
            type="text"
            name="title"
            placeholder="Example: Large pothole near main road"
            value={formData.title}
            onChange={handleChange}
            minLength={5}
            maxLength={100}
            required
          />

          <label>Issue Category</label>
          <div className="report-input-icon">
            <Tag size={18} />
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select issue category</option>
              <option value="POTHOLE">Pothole</option>
              <option value="GARBAGE">Garbage</option>
              <option value="STREETLIGHT">Broken Streetlight</option>
              <option value="WATER_LEAKAGE">Water Leakage</option>
              <option value="DRAINAGE">Drainage Problem</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Describe the civic issue and explain where it is happening..."
            value={formData.description}
            onChange={handleChange}
            minLength={10}
            maxLength={1000}
            rows={5}
            required
          />

          <div className="report-form-heading location-heading">
            <MapPin size={22} />
            <h2>Location Details</h2>
          </div>

          <label>Address / Landmark</label>
          <input
            type="text"
            name="address"
            placeholder="Example: Near SV College, Tirupati"
            value={formData.address}
            onChange={handleChange}
            maxLength={200}
            required
          />

          <div className="coordinate-grid">
            <div>
              <label>Longitude</label>
              <input
                type="number"
                name="longitude"
                placeholder="Example: 78.4867"
                value={formData.longitude}
                onChange={handleChange}
                step="any"
                min="-180"
                max="180"
                required
              />
            </div>

            <div>
              <label>Latitude</label>
              <input
                type="number"
                name="latitude"
                placeholder="Example: 17.3850"
                value={formData.latitude}
                onChange={handleChange}
                step="any"
                min="-90"
                max="90"
                required
              />
            </div>
          </div>

          <p className="coordinate-help">
            Enter the location coordinates of the issue.
          </p>

          <button
            type="submit"
            className="report-submit"
            disabled={loading}
          >
            <Send size={18} />
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default ReportComplaint;
