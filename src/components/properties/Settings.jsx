import React, { useState } from 'react';

const Settings = ({ propertyId, onSave }) => {
  const [settings, setSettings] = useState({
    late_fee_amount: 5000,
    grace_period_days: 5,
    auto_apply_late_fees: true,
    email_notifications: 'all',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(settings);
  };

  if (!propertyId) {
    return <div className="empty">Select a property to manage its settings.</div>;
  }

  return (
    <div className="card">
      <h3><i className="fas fa-cog"></i> Property Settings</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Default Late Fee Amount</label>
          <input type="number" name="late_fee_amount" value={settings.late_fee_amount} onChange={handleChange} placeholder="₦" />
        </div>
        <div className="form-group">
          <label>Grace Period (days)</label>
          <input type="number" name="grace_period_days" value={settings.grace_period_days} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Auto‑apply Late Fees</label>
          <select name="auto_apply_late_fees" value={settings.auto_apply_late_fees} onChange={handleChange}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>
        <div className="form-group">
          <label>Property Email Notifications</label>
          <select name="email_notifications" value={settings.email_notifications} onChange={handleChange}>
            <option value="all">All notifications</option>
            <option value="payments">Only payments</option>
            <option value="bookings">Only bookings</option>
            <option value="none">None</option>
          </select>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Save Settings</button>
        </div>
        <div style={{ borderTop: '1px solid #2a2a35', marginTop: '16px', paddingTop: '16px' }}>
          <h4 style={{ color: '#ef4444', fontSize: '14px' }}><i className="fas fa-exclamation-triangle"></i> Danger Zone</h4>
          <p style={{ fontSize: '13px', color: '#8888a0' }}>Deleting this property will remove all associated data.</p>
          <button className="btn btn-danger btn-sm" style={{ marginTop: '6px' }}><i className="fas fa-trash"></i> Delete Property</button>
        </div>
      </form>
    </div>
  );
};

export default Settings;