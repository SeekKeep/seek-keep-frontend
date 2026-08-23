import React, { useState, useEffect } from 'react';
import { createLease, updateLease } from '../../api/rents';
import { getAllUnits } from '../../api/properties'; // ✅ new endpoint
import { getTenant } from '../../api/tenants';

const LeaseForm = ({ lease, tenants, onSave, onCancel }) => {
  const isEdit = !!lease;
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [error, setError] = useState(null);
  const [tenantCurrentUnitId, setTenantCurrentUnitId] = useState(null);

  const [formData, setFormData] = useState({
    tenant_id: lease?.tenant?.id || '',
    unit_id: lease?.unit?.id || '',
    start_date: lease?.start_date || '',
    end_date: lease?.end_date || '',
    monthly_rent: lease?.monthly_rent || '',
    security_deposit: lease?.security_deposit || '',
    deposit_paid: lease?.deposit_paid ?? false,
    late_fee_amount: lease?.late_fee_amount || 5000,
    grace_period_days: lease?.grace_period_days || 5,
    terms: lease?.terms || '',
    special_clauses: lease?.special_clauses || '',
    lease_document: null,
    status: lease?.status || 'pending',
  });

  // When tenant changes, fetch tenant's current unit
  useEffect(() => {
    if (!formData.tenant_id) {
      setTenantCurrentUnitId(null);
      return;
    }
    const fetchTenant = async () => {
      try {
        const response = await getTenant(formData.tenant_id);
        const tenantData = response.data.data?.tenant;
        if (tenantData?.current_unit?.id) {
          setTenantCurrentUnitId(tenantData.current_unit.id);
          // Auto-select this unit if not editing
          if (!isEdit) {
            setFormData(prev => ({ ...prev, unit_id: tenantData.current_unit.id }));
          }
        } else {
          setTenantCurrentUnitId(null);
          if (!isEdit) {
            setFormData(prev => ({ ...prev, unit_id: '' }));
          }
        }
      } catch (err) {
        console.error('Failed to fetch tenant', err);
      }
    };
    fetchTenant();
  }, [formData.tenant_id, isEdit]);

  // Fetch all units when component mounts (landlord's units)
  useEffect(() => {
    const fetchUnits = async () => {
      setLoadingUnits(true);
      try {
        const response = await getAllUnits(); // ✅ no property_id
        setUnits(response.data.data || []);
      } catch (err) {
        console.error('Failed to fetch units', err);
        setUnits([]);
      } finally {
        setLoadingUnits(false);
      }
    };
    fetchUnits();
  }, []);

  // When unit changes, auto-fill monthly_rent and security_deposit
  useEffect(() => {
    if (!formData.unit_id) {
      return;
    }
    const selectedUnit = units.find(u => u.id === parseInt(formData.unit_id));
    if (selectedUnit) {
      setFormData(prev => ({
        ...prev,
        monthly_rent: selectedUnit.rent_amount || '',
        security_deposit: selectedUnit.security_deposit || '',
      }));
    }
  }, [formData.unit_id, units]);

  // For editing, set the unit to the lease's unit (overrides tenant's current unit)
  useEffect(() => {
    if (isEdit && lease?.unit?.id) {
      setFormData(prev => ({ ...prev, unit_id: lease.unit.id }));
    }
  }, [isEdit, lease]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const payload = {
      tenant: parseInt(formData.tenant_id),
      unit: parseInt(formData.unit_id),
      start_date: formData.start_date,
      end_date: formData.end_date,
      monthly_rent: parseFloat(formData.monthly_rent),
      security_deposit: formData.security_deposit ? parseFloat(formData.security_deposit) : null, // ✅ allow null
      deposit_paid: formData.deposit_paid,
      late_fee_amount: parseFloat(formData.late_fee_amount),
      grace_period_days: parseInt(formData.grace_period_days),
      terms: formData.terms,
      special_clauses: formData.special_clauses,
      status: formData.status,
    };

    try {
      let response;
      if (isEdit) {
        response = await updateLease(lease.id, payload);
      } else {
        response = await createLease(payload);
      }
      onSave(response.data);
    } catch (err) {
      console.error('Lease save failed:', err);
      const errorData = err.response?.data;
      if (errorData?.errors) {
        const messages = Object.entries(errorData.errors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join('; ');
        setError(`Validation failed: ${messages}`);
      } else {
        setError(errorData?.message || 'Failed to save lease.');
      }
    }
  };

  return (
    <div className="card">
      <h3><i className="fas fa-plus"></i> {isEdit ? 'Edit' : 'Create New'} Lease</h3>
      {error && <div className="error" style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Tenant *</label>
            <select name="tenant_id" value={formData.tenant_id} onChange={handleChange} required>
              <option value="">Select tenant</option>
              {tenants.map(t => (
                <option key={t.id} value={t.id}>{t.full_name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Unit *</label>
            <select
              name="unit_id"
              value={formData.unit_id}
              onChange={handleChange}
              required
              disabled={loadingUnits || !formData.tenant_id}
            >
              <option value="">Select unit</option>
              {units.map(u => (
                <option key={u.id} value={u.id}>
                  {u.unit_number} – {u.property_name || 'Unknown Property'}
                  {tenantCurrentUnitId === u.id ? ' (Current Unit)' : ''}
                </option>
              ))}
            </select>
            {loadingUnits && <span style={{ fontSize: '12px', color: '#8888a0' }}>Loading units...</span>}
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Start Date *</label>
            <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>End Date *</label>
            <input type="date" name="end_date" value={formData.end_date} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Monthly Rent *</label>
            <input type="number" step="0.01" name="monthly_rent" value={formData.monthly_rent} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Security Deposit</label>
            <input type="number" step="0.01" name="security_deposit" value={formData.security_deposit} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Late Fee Amount</label>
            <input type="number" step="0.01" name="late_fee_amount" value={formData.late_fee_amount} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Grace Period (days)</label>
            <input type="number" name="grace_period_days" value={formData.grace_period_days} onChange={handleChange} />
          </div>
        </div>
        <div className="form-group">
          <div className="form-checkbox">
            <input type="checkbox" name="deposit_paid" checked={formData.deposit_paid} onChange={handleChange} id="depositPaid" />
            <label htmlFor="depositPaid">Security deposit has been paid</label>
          </div>
        </div>
        <div className="form-group">
          <label>Terms & Conditions</label>
          <textarea name="terms" rows="3" value={formData.terms} onChange={handleChange} placeholder="Standard lease terms..." />
        </div>
        <div className="form-group">
          <label>Special Clauses</label>
          <textarea name="special_clauses" rows="2" value={formData.special_clauses} onChange={handleChange} placeholder="Additional special clauses..." />
        </div>
        <div className="form-group">
          <label>Lease Document</label>
          <input type="file" name="lease_document" onChange={handleChange} style={{ padding: '6px' }} />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> {isEdit ? 'Update' : 'Create'} Lease</button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default LeaseForm;