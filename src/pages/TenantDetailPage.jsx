import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTenant } from '../api/tenants';
import './TenantDetailPage.css';

const TenantDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        setLoading(true);
        const response = await getTenant(id);
        console.log('Full response:', response);
        console.log('Response data:', response.data);

        // Try multiple ways to extract tenant data
        let tenantData = null;

        // Check common response structures
        if (response.data?.data?.tenant) {
          tenantData = response.data.data.tenant;
        } else if (response.data?.tenant) {
          tenantData = response.data.tenant;
        } else if (response.data?.data && typeof response.data.data === 'object') {
          // If data is the tenant object itself
          tenantData = response.data.data;
        } else if (response.data && response.data.id) {
          // If response is directly the tenant object
          tenantData = response.data;
        } else {
          // Fallback: try to find any object with an id in the response
          const keys = Object.keys(response.data || {});
          for (const key of keys) {
            if (response.data[key] && typeof response.data[key] === 'object' && response.data[key].id) {
              tenantData = response.data[key];
              break;
            }
          }
        }

        console.log('Extracted tenant data:', tenantData);

        if (!tenantData) {
          throw new Error('Could not find tenant data in the response.');
        }

        setTenant(tenantData);
      } catch (err) {
        console.error('Failed to fetch tenant:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load tenant details.');
      } finally {
        setLoading(false);
      }
    };

    fetchTenant();
  }, [id]);

  if (loading) return <div className="loading">Loading tenant...</div>;
  if (error) return (
    <div className="error">
      <p>{error}</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );
  if (!tenant) return <div className="empty">Tenant not found.</div>;

  const rental = tenant.current_rental || null;
  const unitLabel = rental?.name || '—';
  const rentLabel = rental?.rate ? `₦${Number(rental.rate).toLocaleString()}` : '—';
  const hasUser = !!tenant.user;

  return (
    <div className="tenant-detail-page">
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-user"></i> Tenant Details
        </div>
        <div className="top-actions">
          <button className="btn btn-outline" onClick={() => navigate('/tenants')}>
            <i className="fas fa-arrow-left"></i> Back to Tenants
          </button>
        </div>
      </div>

      <div className="card">
        <h3><i className="fas fa-user"></i> {tenant.full_name || 'Unknown'}</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span className={`badge badge-${tenant.status || 'pending'}`}>{tenant.status || 'Pending'}</span>
          <span style={{ color: '#8888a0', fontSize: '13px' }}>Tenant #{tenant.id || 'N/A'}</span>
          <span 
            style={{
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: '500',
              background: hasUser ? '#1a3a2a' : '#3a2a1a',
              color: hasUser ? '#4ade80' : '#fbbf24',
            }}
          >
            {hasUser ? 'Online' : 'Offline'}
          </span>
        </div>
        <div className="row"><span className="label">Email</span><span className="value">{tenant.email || '—'}</span></div>
        <div className="row"><span className="label">Phone</span><span className="value">{tenant.phone || '—'}</span></div>
        <div className="row"><span className="label">Date of Birth</span><span className="value">{tenant.date_of_birth || '—'}</span></div>
        <div className="row"><span className="label">NIN (last 4)</span><span className="value">{tenant.nin_last_four || '—'}</span></div>
        <div className="row"><span className="label">Employer</span><span className="value">{tenant.employer || '—'}</span></div>
        <div className="row"><span className="label">Employment Status</span><span className="value">{tenant.employment_status || '—'}</span></div>
        <div className="row"><span className="label">Annual Income</span><span className="value">{tenant.annual_income ? `₦${Number(tenant.annual_income).toLocaleString()}` : '—'}</span></div>
        <div className="row"><span className="label">Unit/Room</span><span className="value">{unitLabel}</span></div>
        <div className="row"><span className="label">Monthly Rent</span><span className="value" style={{ color: '#4ade80' }}>{rentLabel}</span></div>
        <div className="row"><span className="label">Security Deposit</span><span className="value">{tenant.security_deposit ? `₦${Number(tenant.security_deposit).toLocaleString()}` : '—'}</span></div>
        <div className="row"><span className="label">Deposit Paid</span><span className="value" style={{ color: tenant.deposit_paid ? '#4ade80' : '#ef4444' }}>{tenant.deposit_paid ? '✓ Yes' : '✗ No'}</span></div>
        <div className="row"><span className="label">Lease Start</span><span className="value">{tenant.lease_start_date || '—'}</span></div>
        <div className="row"><span className="label">Lease End</span><span className="value">{tenant.lease_end_date || '—'}</span></div>
        <div className="row"><span className="label">Emergency Contact</span><span className="value">
          {tenant.emergency_contact_name ? `${tenant.emergency_contact_name} (${tenant.emergency_contact_relation || 'N/A'}) – ${tenant.emergency_contact_phone || 'N/A'}` : '—'}
        </span></div>
        <div className="row"><span className="label">Notes</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{tenant.notes || '—'}</span></div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #2a2a35' }}>
          <button className="btn btn-primary" onClick={() => navigate(`/tenants/${tenant.id}/edit`)}>
            <i className="fas fa-edit"></i> Edit
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/tenants')}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default TenantDetailPage;