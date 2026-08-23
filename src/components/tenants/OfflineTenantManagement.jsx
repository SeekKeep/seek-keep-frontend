import React, { useState, useEffect } from 'react';
import { 
  sendInvitation, 
  linkTenantToUser, 
  unlinkTenant, 
  recordOfflinePayment,
  createTenant 
} from '../../api/tenants';
import { getProperties, getUnits, getRooms } from '../../api/properties';

const OfflineTenantManagement = ({ tenants, onRefresh }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [paymentData, setPaymentData] = useState({
    amount: '',
    due_date: '',
    paid_date: '',
    payment_method: 'cash',
    notes: '',
  });

  // Form state for new offline tenant
  const [newTenant, setNewTenant] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    property_id: '',
    current_unit_id: '',
    current_room_id: '',
    monthly_rent: '',
    notes: '',
  });
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [formError, setFormError] = useState('');

  // Filter only offline tenants (no user linked)
  const offlineTenants = tenants.filter(t => !t.user);

  // Fetch properties for dropdown
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await getProperties();
        const data = res.data.data || [];
        setProperties(data);
      } catch (err) {
        console.error('Failed to fetch properties', err);
      }
    };
    fetchProperties();
  }, []);

  // Fetch units and rooms when property changes
  useEffect(() => {
    if (!newTenant.property_id) {
      setUnits([]);
      setRooms([]);
      return;
    }
    const fetchParents = async () => {
      setLoadingParents(true);
      try {
        const [unitsRes, roomsRes] = await Promise.all([
          getUnits(newTenant.property_id),
          getRooms({ property_id: newTenant.property_id }),
        ]);
        setUnits(unitsRes.data.data || []);
        setRooms(roomsRes.data.data || []);
        // Reset unit/room selections if they no longer belong
        setNewTenant(prev => ({
          ...prev,
          current_unit_id: '',
          current_room_id: '',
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
  }, [newTenant.property_id]);

  const handleNewTenantChange = (e) => {
    const { name, value } = e.target;
    setNewTenant(prev => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const handleAddOfflineTenant = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validate required fields
    if (!newTenant.first_name || !newTenant.last_name || !newTenant.email || !newTenant.phone) {
      setFormError('First name, last name, email, and phone are required.');
      return;
    }
    if (!newTenant.property_id) {
      setFormError('Please select a property.');
      return;
    }
    if (!newTenant.current_unit_id && !newTenant.current_room_id) {
      setFormError('Please select a unit or a room.');
      return;
    }

    const payload = {
      first_name: newTenant.first_name,
      last_name: newTenant.last_name,
      email: newTenant.email,
      phone: newTenant.phone,
      date_of_birth: newTenant.date_of_birth || null,
      current_unit_id: newTenant.current_unit_id || null,
      current_room_id: newTenant.current_room_id || null,
      monthly_rent: parseFloat(newTenant.monthly_rent) || 0,
      notes: newTenant.notes || '',
      status: 'active',
      is_offline: true,
    };

    try {
      await createTenant(payload);
      // Reset form and close it
      setNewTenant({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        date_of_birth: '',
        property_id: '',
        current_unit_id: '',
        current_room_id: '',
        monthly_rent: '',
        notes: '',
      });
      setShowAddForm(false);
      // Refresh the tenant list
      if (onRefresh) onRefresh();
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.errors) {
        const messages = Object.entries(errorData.errors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join('; ');
        setFormError(`Validation failed: ${messages}`);
      } else {
        setFormError(errorData?.message || 'Failed to add offline tenant.');
      }
    }
  };

  // Existing handlers
  const handleInvite = async (id) => {
    try {
      await sendInvitation(id);
      alert('Invitation sent!');
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handleLink = async (id) => {
    const email = prompt('Enter the email of the user to link:');
    if (!email) return;
    try {
      await linkTenantToUser(id, { email });
      alert('User linked successfully!');
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handleUnlink = async (id) => {
    if (!confirm('Unlink this tenant?')) return;
    try {
      await unlinkTenant(id);
      alert('User unlinked.');
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTenant) return alert('Select a tenant.');
    try {
      await recordOfflinePayment(selectedTenant, paymentData);
      alert('Payment recorded.');
      setPaymentData({ amount: '', due_date: '', paid_date: '', payment_method: 'cash', notes: '' });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  return (
    <>
      <div className="card">
        <h3>
          <i className="fas fa-wifi-slash"></i> Offline Tenant Management
          <button 
            className="btn btn-primary btn-sm" 
            style={{ marginLeft: 'auto' }}
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <i className="fas fa-plus"></i> Add Offline Tenant
          </button>
        </h3>
        <p style={{ color: '#8888a0', marginBottom: '12px' }}>Manage tenants without user accounts.</p>

        {/* Add Offline Tenant Form */}
        {showAddForm && (
          <div style={{ background: '#1a1a2a', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
            <h4 style={{ marginBottom: '12px' }}><i className="fas fa-user-plus"></i> New Offline Tenant</h4>
            {formError && <div className="error" style={{ color: '#ef4444', marginBottom: '12px' }}>{formError}</div>}
            <form onSubmit={handleAddOfflineTenant}>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input type="text" name="first_name" value={newTenant.first_name} onChange={handleNewTenantChange} required />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input type="text" name="last_name" value={newTenant.last_name} onChange={handleNewTenantChange} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input type="email" name="email" value={newTenant.email} onChange={handleNewTenantChange} required />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input type="text" name="phone" value={newTenant.phone} onChange={handleNewTenantChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" name="date_of_birth" value={newTenant.date_of_birth} onChange={handleNewTenantChange} />
              </div>
              <div className="form-group">
                <label>Property *</label>
                <select name="property_id" value={newTenant.property_id} onChange={handleNewTenantChange} required>
                  <option value="">Select a property</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Unit</label>
                  <select 
                    name="current_unit_id" 
                    value={newTenant.current_unit_id} 
                    onChange={handleNewTenantChange}
                    disabled={!newTenant.property_id || loadingParents}
                  >
                    <option value="">Select a unit</option>
                    {units.map(u => (
                      <option key={u.id} value={u.id}>{u.unit_number}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Room</label>
                  <select 
                    name="current_room_id" 
                    value={newTenant.current_room_id} 
                    onChange={handleNewTenantChange}
                    disabled={!newTenant.property_id || loadingParents}
                  >
                    <option value="">Select a room</option>
                    {rooms.map(r => (
                      <option key={r.id} value={r.id}>{r.room_number}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Monthly Rent</label>
                  <input type="number" step="0.01" name="monthly_rent" value={newTenant.monthly_rent} onChange={handleNewTenantChange} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <input type="text" name="notes" value={newTenant.notes} onChange={handleNewTenantChange} placeholder="Optional notes" />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Add Tenant</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Offline Tenants Table */}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tenant</th><th>Email</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {offlineTenants.length === 0 ? (
                <tr><td colSpan="4" className="empty">No offline tenants.</td></tr>
              ) : (
                offlineTenants.map(t => (
                  <tr key={t.id}>
                    <td>{t.full_name}</td>
                    <td>{t.email}</td>
                    <td><span className="badge badge-pending">Offline</span></td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => handleInvite(t.id)}><i className="fas fa-envelope"></i> Invite</button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleLink(t.id)}><i className="fas fa-link"></i> Link User</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Offline Payment */}
      <div className="card">
        <h3><i className="fas fa-money-bill"></i> Record Offline Payment</h3>
        <form onSubmit={handlePaymentSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Tenant</label>
              <select value={selectedTenant} onChange={(e) => setSelectedTenant(e.target.value)} required>
                <option value="">Select tenant</option>
                {offlineTenants.map(t => (
                  <option key={t.id} value={t.id}>{t.full_name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input type="number" step="0.01" value={paymentData.amount} onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={paymentData.due_date} onChange={(e) => setPaymentData({ ...paymentData, due_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Paid Date</label>
              <input type="date" value={paymentData.paid_date} onChange={(e) => setPaymentData({ ...paymentData, paid_date: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Payment Method</label>
            <select value={paymentData.payment_method} onChange={(e) => setPaymentData({ ...paymentData, payment_method: e.target.value })}>
              <option value="cash">Cash</option>
              <option value="check">Check</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="credit_card">Credit Card</option>
            </select>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea rows="2" value={paymentData.notes} onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Record Payment</button>
        </form>
      </div>
    </>
  );
};

export default OfflineTenantManagement;