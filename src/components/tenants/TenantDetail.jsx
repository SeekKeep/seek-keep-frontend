import React from 'react';

const TenantDetail = ({ tenant, onBack, onEdit }) => {
  if (!tenant) return null;

  const rental = tenant.current_rental;
  const unitLabel = rental?.name || '—';
  const rentLabel = rental?.rate ? `₦${Number(rental.rate).toLocaleString()}` : '—';

  return (
    <>
      <div className="card">
        <h3><i className="fas fa-user"></i> Tenant Details</h3>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span className={`badge badge-${tenant.status}`}>{tenant.status}</span>
          <span style={{ color: '#8888a0', fontSize: '13px' }}>Tenant #{tenant.id}</span>
        </div>
        <div className="row"><span className="label">Full Name</span><span className="value">{tenant.full_name}</span></div>
        <div className="row"><span className="label">Email</span><span className="value">{tenant.email}</span></div>
        <div className="row"><span className="label">Phone</span><span className="value">{tenant.phone}</span></div>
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
          {tenant.emergency_contact_name ? `${tenant.emergency_contact_name} (${tenant.emergency_contact_relation}) – ${tenant.emergency_contact_phone}` : '—'}
        </span></div>
        <div className="row"><span className="label">Notes</span><span className="value" style={{ fontWeight: 400, color: '#a0a0b0' }}>{tenant.notes || '—'}</span></div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #2a2a35' }}>
          <button className="btn btn-primary" onClick={onEdit}><i className="fas fa-edit"></i> Edit</button>
          <button className="btn btn-outline" onClick={onBack}><i className="fas fa-arrow-left"></i> Back</button>
        </div>
      </div>
    </>
  );
};

export default TenantDetail;