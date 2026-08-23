import React, { useState } from 'react';

const LeaseSettings = () => {
  const [settings, setSettings] = useState({
    late_fee_amount: 5000,
    grace_period_days: 5,
    auto_renew: false,
    notification_preference: 'all',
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
    alert('Settings saved (placeholder)');
  };

  return (
    <div className="card">
      <h3><i className="fas fa-cog"></i> Lease Settings</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Default Late Fee Amount</label>
          <input type="number" name="late_fee_amount" value={settings.late_fee_amount} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Default Grace Period (days)</label>
          <input type="number" name="grace_period_days" value={settings.grace_period_days} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Auto‑renew Leases</label>
          <select name="auto_renew" value={settings.auto_renew} onChange={handleChange}>
            <option value={false}>No</option>
            <option value={true}>Yes</option>
          </select>
        </div>
        <div className="form-group">
          <label>Notification Preferences</label>
          <select name="notification_preference" value={settings.notification_preference} onChange={handleChange}>
            <option value="all">All reminders</option>
            <option value="expiry">Only expiry alerts</option>
            <option value="none">None</option>
          </select>
        </div>
        <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Save Settings</button>
      </form>
    </div>
  );
};

export default LeaseSettings;