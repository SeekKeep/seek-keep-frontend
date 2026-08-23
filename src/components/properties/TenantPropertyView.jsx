import React, { useState, useEffect } from 'react';
import api from '../../api/axios';

const TenantPropertyView = () => {
  const [tenantData, setTenantData] = useState({
    property: { name: '—', address: '—', property_type: '—' },
    unit: { unit_number: '—', unit_type: '—', rent_amount: 0 },
    lease: {
      start_date: '—',
      end_date: '—',
      monthly_rent: 0,
      security_deposit: 0,
      deposit_paid: false,
      status: '—',
    },
    bookings: [],
    payments: [],
    currentRental: null,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('myproperty');
  const [noProperty, setNoProperty] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTenantData = async () => {
      try {
        // 1. Get profile to retrieve tenant ID
        const profileRes = await api.get('/accounts/jwt/profile/');
        const profile = profileRes.data;

        if (!profile.tenant || profile.tenant.length === 0) {
          setNoProperty(true);
          setLoading(false);
          return;
        }

        const tenant = profile.tenant[0];
        const tenantId = tenant.id;

        // 2. Fetch full tenant details
        const tenantRes = await api.get(`/tenants/${tenantId}/`);
        const tenantDetail = tenantRes.data.data.tenant;

        // 3. Fetch all bookings
        const bookingsRes = await api.get('/properties/bookings/');
        const bookings = bookingsRes.data.data || [];

        // 4. Fetch payments
        const paymentsRes = await api.get('/rents/payments/', { params: { tenant: tenantId } });
        const payments = paymentsRes.data.data || [];

        // Build data
        const currentRental = tenantDetail.current_rental;

        let property = { name: '—', address: '—', property_type: '—' };
        let unit = { unit_number: '—', unit_type: '—', rent_amount: 0 };

        if (currentRental) {
          // We can try to get address from property if we have property_id; for now use '—'
          if (currentRental.type === 'unit') {
            property = {
              name: currentRental.property || '—',
              address: '—',
              property_type: '—',
            };
            unit = {
              unit_number: currentRental.name || '—',
              unit_type: '—',
              rent_amount: parseFloat(currentRental.rate) || 0,
            };
          } else if (currentRental.type === 'room') {
            property = {
              name: currentRental.property || '—',
              address: '—',
              property_type: '—',
            };
            unit = {
              unit_number: currentRental.name || '—',
              unit_type: 'Room',
              rent_amount: parseFloat(currentRental.rate) || 0,
            };
          }
        } else {
          setNoProperty(true);
        }

        const lease = {
          start_date: tenantDetail.lease_start_date || '—',
          end_date: tenantDetail.lease_end_date || '—',
          monthly_rent: parseFloat(tenantDetail.monthly_rent) || 0,
          security_deposit: parseFloat(tenantDetail.security_deposit) || 0,
          deposit_paid: tenantDetail.deposit_paid || false,
          status: tenantDetail.status || '—',
        };

        setTenantData({
          property,
          unit,
          lease,
          bookings,
          payments,
          currentRental,
        });
        setNoProperty(false);
      } catch (err) {
        console.error('Failed to load tenant data:', err);
        setError('Failed to load your data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTenantData();
  }, []);

  if (loading) return <div className="loading">Loading your property...</div>;
  if (error) return <div className="error">{error}</div>;

  const { property, unit, lease, bookings, payments } = tenantData;

  // Compute stats
  const totalProperties = noProperty ? 0 : 1;
  const totalUnitsRooms = noProperty ? 0 : 1;
  const totalBookings = bookings.length;
  const totalPaid = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);
  // Rating placeholder – not available from data; we can omit or show N/A

  return (
    <div className="tenant-property-view">
      {/* ─── Stats ─── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="num">{totalProperties}</div>
          <div className="label">Property</div>
        </div>
        <div className="stat-card">
          <div className="num">{totalUnitsRooms}</div>
          <div className="label">Unit/Room</div>
        </div>
        <div className="stat-card">
          <div className="num">{totalBookings}</div>
          <div className="label">Bookings</div>
        </div>
        <div className="stat-card">
          <div className="num">₦{totalPaid.toLocaleString()}</div>
          <div className="label">Total Paid</div>
        </div>
        <div className="stat-card">
          <div className="num">—</div>
          <div className="label">Rating</div>
        </div>
      </div>

      {/* ─── Info message when no property ─── */}
      {noProperty && (
        <div className="info-message" style={{ marginBottom: '16px', padding: '12px', background: '#1a2a3a', borderRadius: '8px', color: '#fbbf24' }}>
          <i className="fas fa-info-circle"></i> You are not assigned to any property yet.
        </div>
      )}

      {/* ─── Tabs ─── */}
      <div className="tabs" id="tenantTabs">
        <div
          className={`tab ${activeTab === 'myproperty' ? 'active' : ''}`}
          onClick={() => setActiveTab('myproperty')}
        >
          <i className="fas fa-home"></i> My Property
        </div>
        <div
          className={`tab ${activeTab === 'mybookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('mybookings')}
        >
          <i className="fas fa-calendar-check"></i> My Bookings
        </div>
        <div
          className={`tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          <i className="fas fa-credit-card"></i> Payments
        </div>
      </div>

      {/* ─── Tab Content ─── */}
      {activeTab === 'myproperty' && (
        <div className="tab-content active">
          <div className="card">
            <h3><i className="fas fa-building"></i> Your Current Residence</h3>
            <div className="row"><span className="label">Property</span><span className="value">{property.name}</span></div>
            <div className="row"><span className="label">Address</span><span className="value">{property.address}</span></div>
            <div className="row"><span className="label">Unit</span><span className="value">{unit.unit_number}</span></div>
            <div className="row"><span className="label">Type</span><span className="value">{unit.unit_type}</span></div>
            <div className="row"><span className="label">Monthly Rent</span><span className="value" style={{ color: '#4ade80' }}>₦{unit.rent_amount.toLocaleString()}</span></div>
            <div className="row"><span className="label">Lease</span><span className="value">{lease.start_date} – {lease.end_date}</span></div>
            <div className="row"><span className="label">Status</span><span className="value"><span className="badge badge-active">{lease.status}</span></span></div>
          </div>
          {/* Reviews section (placeholder) */}
          <div className="card">
            <h3><i className="fas fa-star"></i> Reviews & Ratings</h3>
            <div className="row"><span className="label">Your Rating</span><span className="value">⭐ —</span></div>
            <div className="row"><span className="label">Review</span><span className="value" style={{ fontStyle: 'italic' }}>No review yet.</span></div>
          </div>
        </div>
      )}

      {activeTab === 'mybookings' && (
        <div className="tab-content active">
          <div className="card">
            <h3><i className="fas fa-calendar-check"></i> Your Bookings</h3>
            {bookings.length === 0 ? (
              <p className="empty">No bookings found.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Room</th><th>Check‑in</th><th>Check‑out</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.room?.room_number || '—'}</td>
                        <td>{b.check_in}</td>
                        <td>{b.check_out}</td>
                        <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="tab-content active">
          <div className="card">
            <h3><i className="fas fa-credit-card"></i> Payment History</h3>
            {payments.length === 0 ? (
              <p className="empty">No payments recorded.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Date</th><th>Amount</th><th>Method</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td>{p.paid_date || p.due_date}</td>
                        <td>₦{parseFloat(p.amount).toLocaleString()}</td>
                        <td>{p.payment_method || '—'}</td>
                        <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantPropertyView;