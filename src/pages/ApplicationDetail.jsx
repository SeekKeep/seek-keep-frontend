import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getApplication } from '../api/tenants';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await getApplication(id);
        setApplication(response.data.data);
      } catch (err) {
        setError('Failed to load application.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!application) return <div className="empty">Application not found.</div>;

  return (
    <div className="application-detail-page">
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-clipboard-list"></i> Application Details
        </div>
        <div className="top-actions">
          <button className="btn btn-outline" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Application #{application.id}</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span className={`badge badge-${application.status}`}>{application.status}</span>
          <span style={{ color: '#8888a0', fontSize: '13px' }}>Applied: {new Date(application.application_date).toLocaleDateString()}</span>
        </div>
        <div className="row"><span className="label">Applicant</span><span className="value">{application.tenant?.full_name}</span></div>
        <div className="row"><span className="label">Unit</span><span className="value">{application.unit_applied?.unit_number}</span></div>
        <div className="row"><span className="label">Property</span><span className="value">{application.property_name || 'N/A'}</span></div>
        <div className="row"><span className="label">Status</span><span className="value"><span className={`badge badge-${application.status}`}>{application.status}</span></span></div>
        {application.review_notes && (
          <div className="row"><span className="label">Review Notes</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{application.review_notes}</span></div>
        )}
        {application.reviewed_by && (
          <div className="row"><span className="label">Reviewed By</span><span className="value">{application.reviewed_by_username}</span></div>
        )}
        {application.reviewed_at && (
          <div className="row"><span className="label">Reviewed At</span><span className="value">{new Date(application.reviewed_at).toLocaleString()}</span></div>
        )}
        <div style={{ marginTop: '12px' }}>
          <button className="btn btn-outline" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;