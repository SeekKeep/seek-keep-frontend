import React from 'react';

const LeaseDetail = ({ lease, onBack, onEdit, onTerminate }) => {
  if (!lease) return null;

  const daysRemaining = Math.max(0, Math.ceil((new Date(lease.end_date) - new Date()) / (1000 * 60 * 60 * 24)));

  return (
    <>
      <div className="card">
        <h3><i className="fas fa-file-alt"></i> Lease Details</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span className={`badge badge-${lease.status}`}>{lease.status}</span>
          <span style={{ color: '#8888a0', fontSize: '13px' }}>Lease #{lease.id}</span>
        </div>
        <div className="lease-detail-grid">
          <div>
            <div className="row"><span className="label">Tenant</span><span className="value">{lease.tenant?.full_name}</span></div>
            <div className="row"><span className="label">Email</span><span className="value">{lease.tenant?.email}</span></div>
            <div className="row"><span className="label">Phone</span><span className="value">{lease.tenant?.phone}</span></div>
            <div className="row"><span className="label">Unit</span><span className="value">{lease.unit?.unit_number}</span></div>
            <div className="row"><span className="label">Property</span><span className="value">{lease.unit?.property_ref?.name}</span></div>
            <div className="row"><span className="label">Address</span><span className="value">{lease.unit?.property_ref?.address}</span></div>
          </div>
          <div>
            <div className="row"><span className="label">Monthly Rent</span><span className="value" style={{ color: '#4ade80' }}>₦{Number(lease.monthly_rent).toLocaleString()}</span></div>
            <div className="row"><span className="label">Security Deposit</span><span className="value">₦{Number(lease.security_deposit).toLocaleString()}</span></div>
            <div className="row"><span className="label">Deposit Paid</span><span className="value" style={{ color: lease.deposit_paid ? '#4ade80' : '#ef4444' }}>{lease.deposit_paid ? '✓ Yes' : '✗ No'}</span></div>
            <div className="row"><span className="label">Late Fee</span><span className="value">₦{Number(lease.late_fee_amount).toLocaleString()}</span></div>
            <div className="row"><span className="label">Grace Period</span><span className="value">{lease.grace_period_days} days</span></div>
            <div className="row"><span className="label">Start Date</span><span className="value">{new Date(lease.start_date).toLocaleDateString()}</span></div>
            <div className="row"><span className="label">End Date</span><span className="value">{new Date(lease.end_date).toLocaleDateString()}</span></div>
            <div className="row"><span className="label">Days Remaining</span><span className="value" style={{ color: '#fbbf24' }}>{daysRemaining}</span></div>
          </div>
        </div>
        <div className="row"><span className="label">Terms</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{lease.terms || 'N/A'}</span></div>
        <div className="row"><span className="label">Special Clauses</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{lease.special_clauses || 'N/A'}</span></div>
        {lease.lease_document && (
          <div className="row"><span className="label">Document</span><span className="value"><a href={lease.lease_document} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa' }}><i className="fas fa-file-pdf"></i> Download</a></span></div>
        )}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #2a2a35' }}>
          <button className="btn btn-primary" onClick={onEdit}><i className="fas fa-edit"></i> Edit</button>
          {lease.status === 'active' && (
            <button className="btn btn-danger" onClick={() => onTerminate(lease.id)}><i className="fas fa-times"></i> Terminate</button>
          )}
          <button className="btn btn-outline" onClick={onBack}><i className="fas fa-arrow-left"></i> Back</button>
        </div>
      </div>
    </>
  );
};

export default LeaseDetail;