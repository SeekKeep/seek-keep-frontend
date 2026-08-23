import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLease } from '../api/rents';

const TenantLeaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lease, setLease] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const printRef = useRef();

  useEffect(() => {
    const fetchLease = async () => {
      try {
        const response = await getLease(id);
        setLease(response.data.data.lease);
      } catch (err) {
        console.error('Failed to fetch lease:', err);
        setError('Failed to load lease details.');
      } finally {
        setLoading(false);
      }
    };
    fetchLease();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="loading">Loading lease...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!lease) return <div className="empty">Lease not found.</div>;

  const daysRemaining = Math.max(0, Math.ceil((new Date(lease.end_date) - new Date()) / (1000 * 60 * 60 * 24)));
  const formattedStart = new Date(lease.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const formattedEnd = new Date(lease.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="leases-container" ref={printRef}>
      {/* Top Bar – hidden when printing */}
      <div className="top-bar no-print">
        <div className="brand">
          <i className="fas fa-file-alt"></i> Lease Details
        </div>
        <div className="top-actions">
          <button className="btn btn-primary" onClick={handlePrint}>
            <i className="fas fa-download"></i> Download (PDF)
          </button>
          <button className="btn btn-outline" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>

      {/* Printable Lease Document */}
      <div className="lease-document">
        {/* Header with logo – visible in print */}
        <div className="lease-header print-only">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <i className="fas fa-key" style={{ fontSize: '32px', color: '#60a5fa' }}></i>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#fff' }}>
              Seek<span style={{ color: '#60a5fa' }}>Keep</span>
            </span>
          </div>
          <div style={{ borderBottom: '2px solid #2a2a35', marginBottom: '16px' }}></div>
        </div>

        <div className="card" style={{ marginBottom: '0' }}>
          <h3 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><i className="fas fa-file-signature"></i> Lease Agreement</span>
            <span style={{ fontSize: '14px', fontWeight: 400, color: '#8888a0' }}>#{lease.id}</span>
          </h3>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <span className={`badge badge-${lease.status}`}>{lease.status.toUpperCase()}</span>
            <span style={{ color: '#8888a0', fontSize: '13px' }}>Issued: {new Date(lease.created_at).toLocaleDateString()}</span>
          </div>

          <div className="lease-detail-grid">
            <div>
              <h4 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '8px' }}>Tenant Information</h4>
              <div className="row"><span className="label">Full Name</span><span className="value">{lease.tenant?.full_name}</span></div>
              <div className="row"><span className="label">Email</span><span className="value">{lease.tenant?.email}</span></div>
              <div className="row"><span className="label">Phone</span><span className="value">{lease.tenant?.phone}</span></div>
              <div className="row"><span className="label">Address</span><span className="value">{lease.tenant?.address || 'N/A'}</span></div>
            </div>
            <div>
              <h4 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '8px' }}>Property Details</h4>
              <div className="row"><span className="label">Property</span><span className="value">{lease.unit?.property_ref?.name}</span></div>
              <div className="row"><span className="label">Address</span><span className="value">{lease.unit?.property_ref?.address}</span></div>
              <div className="row"><span className="label">Unit</span><span className="value">{lease.unit?.unit_number}</span></div>
              <div className="row"><span className="label">Unit Type</span><span className="value">{lease.unit?.unit_type}</span></div>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <h4 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '8px' }}>Lease Terms</h4>
            <div className="lease-detail-grid">
              <div>
                <div className="row"><span className="label">Start Date</span><span className="value">{formattedStart}</span></div>
                <div className="row"><span className="label">End Date</span><span className="value">{formattedEnd}</span></div>
                <div className="row"><span className="label">Days Remaining</span><span className="value" style={{ color: '#fbbf24' }}>{daysRemaining}</span></div>
              </div>
              <div>
                <div className="row"><span className="label">Monthly Rent</span><span className="value" style={{ color: '#4ade80' }}>₦{Number(lease.monthly_rent).toLocaleString()}</span></div>
                <div className="row"><span className="label">Security Deposit</span><span className="value">₦{Number(lease.security_deposit).toLocaleString()}</span></div>
                <div className="row"><span className="label">Deposit Paid</span><span className="value" style={{ color: lease.deposit_paid ? '#4ade80' : '#ef4444' }}>{lease.deposit_paid ? '✓ Yes' : '✗ No'}</span></div>
                <div className="row"><span className="label">Status</span><span className="value"><span className={`badge badge-${lease.status}`}>{lease.status}</span></span></div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <h4 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '8px' }}>Additional Clauses</h4>
            <div className="row"><span className="label">Terms</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{lease.terms || 'Standard terms apply.'}</span></div>
            <div className="row"><span className="label">Special Clauses</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{lease.special_clauses || 'None'}</span></div>
          </div>

          {lease.lease_document && (
            <div style={{ marginTop: '12px' }}>
              <h4 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '8px' }}>Attached Document</h4>
              <div className="row">
                <span className="label">Lease Agreement</span>
                <span className="value">
                  <a href={lease.lease_document} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', textDecoration: 'none' }}>
                    <i className="fas fa-file-pdf"></i> Download PDF
                  </a>
                </span>
              </div>
            </div>
          )}

          <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #2a2a35', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#8888a0', fontSize: '12px' }}>Generated by Seek-Keep • {new Date().toLocaleDateString()}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {lease.lease_document && (
                <a href={lease.lease_document} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm no-print">
                  <i className="fas fa-file-pdf"></i> Open PDF
                </a>
              )}
              <button className="btn btn-outline btn-sm no-print" onClick={handlePrint}>
                <i className="fas fa-print"></i> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payments – optional */}
      {lease.recent_payments && lease.recent_payments.length > 0 && (
        <div className="card no-print">
          <h3><i className="fas fa-history"></i> Recent Payments</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {lease.recent_payments.map(p => (
                  <tr key={p.id}>
                    <td>{new Date(p.paid_date).toLocaleDateString()}</td>
                    <td>₦{Number(p.amount).toLocaleString()}</td>
                    <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantLeaseDetail;