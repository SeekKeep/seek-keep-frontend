import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { getMyTenancies, getMyApplications } from '../api/tenants';
import './TenantDashboard.css';

const TenantDashboard = () => {
  const { user } = useAuth();
  const [tenantId, setTenantId] = useState(null);
  const [tenancies, setTenancies] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tenancies');
  const [stats, setStats] = useState({
    totalTenancies: 0,
    status: 'inactive',
    evictions: 0,
    applications: 0,
    documents: 0,
  });

  // Get tenant ID from profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/accounts/jwt/profile/');
        const profile = res.data;
        if (profile.tenant && profile.tenant.length > 0) {
          setTenantId(profile.tenant[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      }
    };
    fetchProfile();
  }, []);

  // Fetch all data when tenantId is available
  useEffect(() => {
    if (!tenantId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [tenanciesRes, tenantRes, appsRes] = await Promise.all([
          getMyTenancies(),
          api.get(`/tenants/${tenantId}/`),
          getMyApplications(),
        ]);

        const tenancyData = tenanciesRes.data.data || [];
        setTenancies(tenancyData);

        const docData = tenantRes.data.data?.documents || [];
        setDocuments(docData);

        const appData = appsRes.data.data || [];
        setApplications(appData);

        // Compute stats
        const total = tenancyData.length;
        const active = tenancyData.some(t => t.status === 'current');
        const evictions = tenancyData.filter(t => t.status === 'evicted' || t.status === 'rejected').length;

        setStats({
          totalTenancies: total,
          status: active ? 'active' : 'inactive',
          evictions: evictions,
          applications: appData.length,
          documents: docData.length,
        });
      } catch (err) {
        console.error('Failed to fetch tenant data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tenantId]);

  if (loading) return <div className="loading">Loading your dashboard...</div>;
  if (!tenantId) return <div className="empty">You are not registered as a tenant.</div>;

  return (
    <div className="tenant-dashboard">
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="icon"><i className="fas fa-home"></i></div>
          <div className="num">{stats.totalTenancies}</div>
          <div className="label">Total Tenancies</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: stats.status === 'active' ? '#4ade80' : '#8888a0' }}>
            <i className={`fas ${stats.status === 'active' ? 'fa-check-circle' : 'fa-circle'}`}></i>
          </div>
          <div className="num" style={{ color: stats.status === 'active' ? '#4ade80' : '#8888a0' }}>
            {stats.status === 'active' ? 'Active' : 'Inactive'}
          </div>
          <div className="label">Status</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#ef4444' }}><i className="fas fa-user-slash"></i></div>
          <div className="num">{stats.evictions}</div>
          <div className="label">Evictions</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#60a5fa' }}><i className="fas fa-file-alt"></i></div>
          <div className="num">{stats.applications}</div>
          <div className="label">Applications</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#fbbf24' }}><i className="fas fa-file"></i></div>
          <div className="num">{stats.documents}</div>
          <div className="label">Documents</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <div
          className={`tab ${activeTab === 'tenancies' ? 'active' : ''}`}
          onClick={() => setActiveTab('tenancies')}
        >
          <i className="fas fa-list"></i> All Tenancies
        </div>
        <div
          className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <i className="fas fa-file"></i> Documents
        </div>
        <div
          className={`tab ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <i className="fas fa-clipboard-list"></i> Applications
        </div>
      </div>

      {/* Content */}
      <div className="tab-content-wrapper">
        {activeTab === 'tenancies' && (
          <div className="card">
            <h3><i className="fas fa-home"></i> All Tenancies</h3>
            {tenancies.length === 0 ? (
              <p className="empty">No tenancies found.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Address</th>
                      <th>Unit/Room</th>
                      <th>Landlord</th>
                      <th>Status</th>
                      <th>Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenancies.map((t, idx) => (
                      <tr key={idx}>
                        <td><strong>{t.property}</strong></td>
                        <td>{t.address || '—'}</td>
                        <td>{t.unit_number || t.room_number || '—'}</td>
                        <td>{t.landlord || '—'}</td>
                        <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                        <td>{t.start_date} – {t.end_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="card">
            <h3><i className="fas fa-file"></i> Documents</h3>
            {documents.length === 0 ? (
              <p className="empty">No documents uploaded.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Title</th><th>Type</th><th>Uploaded</th></tr>
                  </thead>
                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc.id}>
                        <td>{doc.title}</td>
                        <td>{doc.document_type}</td>
                        <td>{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="card">
            <h3><i className="fas fa-clipboard-list"></i> Applications</h3>
            {applications.length === 0 ? (
              <p className="empty">No applications found.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Unit Applied</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id}>
                        <td>{app.unit_applied?.unit_number || 'N/A'}</td>
                        <td>{new Date(app.application_date).toLocaleDateString()}</td>
                        <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantDashboard;