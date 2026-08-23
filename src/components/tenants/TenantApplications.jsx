import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplications } from '../../api/tenants';

const TenantApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchApplications = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await getApplications(params);
      setApplications(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch applications', err);
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const handleView = (id) => {
    navigate(`/applications/${id}`);
  };

  const handleReview = (id) => {
    navigate(`/applications/${id}/review`);
  };

  if (loading) return <div className="loading">Loading applications...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="card">
      <h3><i className="fas fa-clipboard-list"></i> Tenant Applications</h3>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0' }}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="waiting">Waiting</option>
        </select>
        <button className="btn btn-outline btn-sm" onClick={() => setStatusFilter('')}>Clear</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Applicant</th><th>Unit</th><th>Property</th><th>Date</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr><td colSpan="6" className="empty">No applications.</td></tr>
            ) : (
              applications.map(app => (
                <tr key={app.id}>
                  <td>{app.tenant?.full_name}</td>
                  <td>{app.unit_applied?.unit_number}</td>
                  <td>{app.property_name || 'N/A'}</td>
                  <td>{new Date(app.application_date).toLocaleDateString()}</td>
                  <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => handleView(app.id)}><i className="fas fa-eye"></i> View</button>
                    {app.status === 'pending' && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleReview(app.id)}><i className="fas fa-edit"></i> Review</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TenantApplications;