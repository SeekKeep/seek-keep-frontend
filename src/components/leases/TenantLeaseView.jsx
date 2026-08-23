import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyLeases } from '../../api/rents';

const TenantLeaseView = () => {
  const navigate = useNavigate();
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('mylease');

  useEffect(() => {
    const fetchLeases = async () => {
      try {
        const response = await getMyLeases();
        setLeases(response.data.data || []);
      } catch (err) {
        console.error('Failed to fetch leases:', err);
        setError('Failed to load your leases.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeases();
  }, []);

  if (loading) return <div className="loading">Loading your leases...</div>;
  if (error) return <div className="error">{error}</div>;
  if (leases.length === 0) return <div className="empty">You have no leases.</div>;

  // Compute stats
  const now = new Date();
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const active = leases.filter(l => l.status === 'active');
  const expiringSoon = active.filter(l => new Date(l.end_date) <= thirtyDays);
  const terminated = leases.filter(l => l.status === 'terminated');
  const expired = leases.filter(l => l.status === 'expired');

  const stats = {
    total: leases.length,
    active: active.length,
    expiringSoon: expiringSoon.length,
    terminated: terminated.length,
    expired: expired.length,
  };

  const handleViewLease = (leaseId) => {
    navigate(`/leases/${leaseId}`);
  };

  return (
    <div className="tenant-lease-view">
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="icon"><i className="fas fa-file-signature"></i></div>
          <div className="num">{stats.total}</div>
          <div className="label">Total Leases</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#4ade80' }}><i className="fas fa-check-circle"></i></div>
          <div className="num">{stats.active}</div>
          <div className="label">Active</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#fbbf24' }}><i className="fas fa-clock"></i></div>
          <div className="num">{stats.expiringSoon}</div>
          <div className="label">Expiring Soon (30d)</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#ef4444' }}><i className="fas fa-times-circle"></i></div>
          <div className="num">{stats.terminated}</div>
          <div className="label">Terminated</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#8888a0' }}><i className="fas fa-calendar-alt"></i></div>
          <div className="num">{stats.expired}</div>
          <div className="label">Expired</div>
        </div>
      </div>

      {/* Tabs (Tenant) */}
      <div className="tabs">
        <div
          className={`tab ${activeTab === 'mylease' ? 'active' : ''}`}
          onClick={() => setActiveTab('mylease')}
        >
          <i className="fas fa-list"></i> My Leases
        </div>
        <div
          className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <i className="fas fa-file-pdf"></i> Lease Documents
        </div>
      </div>

      {/* Tab: My Leases */}
      {activeTab === 'mylease' && (
        <div className="card">
          <h3><i className="fas fa-file-signature"></i> All Your Leases</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Landlord</th>
                  <th>Property</th>
                  <th>Unit/Room</th>
                  <th>Rent</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leases.map(lease => (
                  <tr key={lease.id}>
                    <td>{lease.unit?.property_ref?.landlord?.full_name || 'N/A'}</td>
                    <td>{lease.unit?.property_ref?.name || 'N/A'}</td>
                    <td>{lease.unit?.unit_number || 'N/A'}</td>
                    <td>₦{Number(lease.monthly_rent).toLocaleString()}</td>
                    <td>{new Date(lease.start_date).toLocaleDateString()}</td>
                    <td>{new Date(lease.end_date).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${lease.status}`}>{lease.status}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => handleViewLease(lease.id)}>
                        <i className="fas fa-eye"></i> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Lease Documents */}
      {activeTab === 'documents' && (
        <div className="card">
          <h3><i className="fas fa-file-pdf"></i> Lease Documents</h3>
          {leases.some(l => l.lease_document) ? (
            leases.map(lease => (
              lease.lease_document && (
                <div key={lease.id} className="row">
                  <span className="label">Lease #{lease.id} – {lease.unit?.property_ref?.name}</span>
                  <span className="value">
                    <a href={lease.lease_document} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', textDecoration: 'none' }}>
                      <i className="fas fa-file-pdf"></i> {lease.lease_document.split('/').pop()}
                    </a>
                  </span>
                </div>
              )
            ))
          ) : (
            <p className="empty">No documents uploaded.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TenantLeaseView;