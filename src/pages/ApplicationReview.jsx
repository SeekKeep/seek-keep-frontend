import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getApplication, updateApplication } from '../api/tenants';

const ApplicationReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewData, setReviewData] = useState({
    status: '',
    review_notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await getApplication(id);
        setApplication(response.data.data);
        setReviewData({
          status: response.data.data.status,
          review_notes: response.data.data.review_notes || '',
        });
      } catch (err) {
        setError('Failed to load application.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReviewData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (status) => {
    if (!reviewData.review_notes.trim()) {
      alert('Please enter review notes.');
      return;
    }
    setSubmitting(true);
    try {
      await updateApplication(id, {
        status: status,
        review_notes: reviewData.review_notes,
      });
      navigate(`/applications/${id}`);
    } catch (err) {
      alert('Failed to update application: ' + (err.response?.data?.message || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!application) return <div className="empty">Application not found.</div>;

  return (
    <div className="application-review-page">
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-edit"></i> Review Application #{application.id}
        </div>
        <div className="top-actions">
          <button className="btn btn-outline" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>

      <div className="card">
        <h3><i className="fas fa-user"></i> Applicant: {application.tenant?.full_name}</h3>
        <div className="row"><span className="label">Unit</span><span className="value">{application.unit_applied?.unit_number}</span></div>
        <div className="row"><span className="label">Property</span><span className="value">{application.property_name || 'N/A'}</span></div>
        <div className="row"><span className="label">Current Status</span><span className="value"><span className={`badge badge-${application.status}`}>{application.status}</span></span></div>
      </div>

      <div className="card">
        <h3><i className="fas fa-pen"></i> Review</h3>
        <div className="form-group">
          <label>Review Notes *</label>
          <textarea
            name="review_notes"
            rows="4"
            value={reviewData.review_notes}
            onChange={handleChange}
            placeholder="Enter your review notes..."
            required
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-success"
            onClick={() => handleSubmit('approved')}
            disabled={submitting}
          >
            <i className="fas fa-check"></i> Approve
          </button>
          <button
            className="btn btn-danger"
            onClick={() => handleSubmit('rejected')}
            disabled={submitting}
          >
            <i className="fas fa-times"></i> Reject
          </button>
          <button
            className="btn btn-outline"
            onClick={() => navigate(-1)}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationReview;