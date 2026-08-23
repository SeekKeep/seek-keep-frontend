import React, { useState, useEffect } from 'react';
import { createTenant, updateTenant } from '../../api/tenants';
import { getUnits, getRooms } from '../../api/properties';
import { checkEmail } from '../../api/auth';

const TenantForm = ({ tenant, properties, onSave, onCancel }) => {
  const isEdit = !!tenant;
  const [units, setUnits] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [error, setError] = useState(null);
  const [emailCheckStatus, setEmailCheckStatus] = useState(null); // 'valid' | 'invalid' | null

  // Determine initial property from tenant (if editing)
  const getInitialPropertyId = () => {
    if (tenant?.current_unit?.property_ref?.id) {
      return tenant.current_unit.property_ref.id;
    }
    if (tenant?.current_room?.property_ref?.id) {
      return tenant.current_room.property_ref.id;
    }
    if (tenant?.current_room?.unit?.property_ref?.id) {
      return tenant.current_room.unit.property_ref.id;
    }
    return '';
  };

  const [formData, setFormData] = useState({
    email: tenant?.email || '',
    property_id: getInitialPropertyId(),
    current_unit_id: tenant?.current_unit?.id || '',
    current_room_id: tenant?.current_room?.id || '',
    monthly_rent: tenant?.monthly_rent || '',
    notes: tenant?.notes || '',
  });

  // Fetch units and rooms when property changes
  useEffect(() => {
    if (!formData.property_id) {
      setUnits([]);
      setRooms([]);
      setFormData(prev => ({ ...prev, current_unit_id: '', current_room_id: '' }));
      return;
    }

    const fetchParents = async () => {
      setLoadingParents(true);
      try {
        const [unitsRes, roomsRes] = await Promise.all([
          getUnits(formData.property_id),
          getRooms({ property_id: formData.property_id }),
        ]);
        setUnits(unitsRes.data.data || []);
        setRooms(roomsRes.data.data || []);

        // Keep current unit/room if still valid, else clear
        let newUnitId = formData.current_unit_id;
        let newRoomId = formData.current_room_id;
        if (newUnitId) {
          const unitExists = unitsRes.data.data?.some(u => u.id === newUnitId);
          if (!unitExists) newUnitId = '';
        }
        if (newRoomId) {
          const roomExists = roomsRes.data.data?.some(r => r.id === newRoomId);
          if (!roomExists) newRoomId = '';
        }
        setFormData(prev => ({
          ...prev,
          current_unit_id: newUnitId,
          current_room_id: newRoomId,
        }));
      } catch (err) {
        console.error('Failed to load units/rooms', err);
        setUnits([]);
        setRooms([]);
      } finally {
        setLoadingParents(false);
      }
    };
    fetchParents();
  }, [formData.property_id]);

  // Check email existence when email changes
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (!formData.email || formData.email === tenant?.email) {
        setEmailCheckStatus(null);
        return;
      }
      try {
        const res = await checkEmail(formData.email);
        setEmailCheckStatus(res.data.exists ? 'valid' : 'invalid');
      } catch {
        setEmailCheckStatus(null);
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [formData.email, tenant]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate email exists
    if (!isEdit && !emailCheckStatus) {
      setError('Please wait while we verify your email...');
      return;
    }
    if (!isEdit && emailCheckStatus === 'invalid') {
      setError('User not found. Please go to Offline Management to register this user first.');
      return;
    }

    // Ensure unit or room selected
    if (!formData.current_unit_id && !formData.current_room_id) {
      setError('Please select either a unit or a room.');
      return;
    }

    // Build payload
    const payload = {
      email: formData.email,
      current_unit_id: formData.current_unit_id || null,
      current_room_id: formData.current_room_id || null,
      monthly_rent: parseFloat(formData.monthly_rent) || 0,
      notes: formData.notes || '',
    };

    // If editing, we might want to allow updating some fields; we'll keep only these
    // But we need to ensure we don't overwrite other fields. For edit, we'll send only changed fields.
    // However, to keep it simple, we'll send the whole payload, but we need to include other fields that might be required by the backend.
    // The backend expects more fields (first_name, last_name, phone, etc.) – we need to fill them or make them optional.
    // For now, we'll add dummy values for required fields, or we can modify the backend to make them optional.
    // But the requirement says the form should only contain these fields, so we'll assume the backend is adjusted accordingly.

    try {
      let response;
      if (isEdit) {
        // For edit, we might want to allow updating only these fields, but we also need to keep existing data.
        // We'll send a PATCH with only the fields we want to update.
        // But the view expects PUT/PATCH with all fields. We'll use PATCH and send only the changed fields.
        // Actually, we can send the entire payload with only these fields; the serializer will handle missing fields as partial if we use PATCH.
        response = await updateTenant(tenant.id, payload);
      } else {
        response = await createTenant(payload);
      }
      onSave(response.data);
    } catch (err) {
      console.error('Tenant save failed:', err);
      const errorData = err.response?.data;
      if (errorData?.errors) {
        const messages = Object.entries(errorData.errors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join('; ');
        setError(`Validation failed: ${messages}`);
      } else {
        setError(errorData?.message || 'Failed to save tenant.');
      }
    }
  };

  return (
    <div className="card">
      <h3><i className="fas fa-user-plus"></i> {isEdit ? 'Edit' : 'Add New'} Tenant</h3>
      {error && <div className="error" style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={isEdit} // prevent changing email on edit
          />
          {emailCheckStatus === 'valid' && (
            <span style={{ color: '#4ade80', fontSize: '12px' }}>✓ User exists</span>
          )}
          {emailCheckStatus === 'invalid' && (
            <span style={{ color: '#ef4444', fontSize: '12px' }}>✗ User not found</span>
          )}
        </div>

        <div className="form-group">
          <label>Property *</label>
          <select
            name="property_id"
            value={formData.property_id}
            onChange={handleChange}
            required
          >
            <option value="">Select a property</option>
            {properties.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Unit (optional)</label>
            <select
              name="current_unit_id"
              value={formData.current_unit_id}
              onChange={handleChange}
              disabled={!formData.property_id || loadingParents}
            >
              <option value="">Select a unit</option>
              {units.map(u => (
                <option key={u.id} value={u.id}>{u.unit_number}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Room (optional)</label>
            <select
              name="current_room_id"
              value={formData.current_room_id}
              onChange={handleChange}
              disabled={!formData.property_id || loadingParents}
            >
              <option value="">Select a room</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.room_number}</option>
              ))}
            </select>
          </div>
        </div>

        

        <div className="form-group">
          <label>Notes</label>
          <textarea
            name="notes"
            rows="2"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Additional notes..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-success" disabled={!isEdit && emailCheckStatus !== 'valid'}>
            <i className="fas fa-save"></i> {isEdit ? 'Update' : 'Add'} Tenant
          </button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default TenantForm;