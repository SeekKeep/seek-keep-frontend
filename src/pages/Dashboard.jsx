import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, isLandlord, isTenant } = useAuth();
  const [currentRole, setCurrentRole] = useState('landlord');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // Fetch dashboard data based on role
  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/core/dashboard/?role=${currentRole}`);
        // Check if the backend returned an error status
        if (response.data.status === 'error') {
          setError(response.data.message || 'Failed to load dashboard');
          setData(null);
          return;
        }
        setData(response.data);
      } catch (err) {
        console.error('Error fetching dashboard:', err);
        setError(err.response?.data?.message || 'Failed to load dashboard');
        if (err.response?.status === 401) {
          logout();
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [currentRole, logout]);

  const switchRole = (role) => {
    if (role !== currentRole) {
      setCurrentRole(role);
    }
  };

  const showSwitcher = isLandlord && isTenant;

  // Loading / Error / Empty states
  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!data || !data.data) {
    return (
      <div className="dashboard-container">
        <div className="error">No data available.</div>
      </div>
    );
  }

  const dashboardData = data.data;
  const role = data.role;

  return (
    <div className="dashboard-container">
      <div className="dashboard-wrapper">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="brand">
            <i className="fas fa-key"></i> Seek<span style={{ color: '#60a5fa' }}>Keep</span>
          </div>
          <div className="top-actions">
            <Link to="/profile" className="btn btn-outline">
              <i className="fas fa-user"></i> Profile
            </Link>
            <Link to="/properties" className="btn btn-outline">
              <i className="fas fa-user"></i> Properties
            </Link>
            <Link to="/tenants" className="btn btn-outline">
              <i className="fas fa-user"></i> Tenants
            </Link>
            <Link to="/leases" className="btn btn-outline">
              <i className="fas fa-user"></i> Leases
            </Link>
            <button onClick={logout} className="btn btn-danger">
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </div>

        {/* Role Switcher */}
        {showSwitcher && (
          <div className="role-switcher">
            <button
              className={`role-btn ${currentRole === 'landlord' ? 'active' : ''}`}
              onClick={() => switchRole('landlord')}
            >
              🏢 Landlord
            </button>
            <button
              className={`role-btn ${currentRole === 'tenant' ? 'active' : ''}`}
              onClick={() => switchRole('tenant')}
            >
              👤 Tenant
            </button>
          </div>
        )}

        {/* Landlord Dashboard */}
        {role === 'landlord' && (
          <div className="role-section active">
            {/* Stats Grid */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="icon"><i className="fas fa-building"></i></div>
                <div className="number">{dashboardData.metrics?.property_count || 0}</div>
                <div className="label">Properties</div>
              </div>
              <div className="stat-card">
                <div className="icon"><i className="fas fa-door-open"></i></div>
                <div className="number">{dashboardData.metrics?.unit_count || 0}</div>
                <div className="label">Units</div>
              </div>
              <div className="stat-card">
                <div className="icon green"><i className="fas fa-bed"></i></div>
                <div className="number">{dashboardData.metrics?.total_rooms || 0}</div>
                <div className="label">Rooms</div>
              </div>
              <div className="stat-card">
                <div className="icon yellow"><i className="fas fa-calendar-check"></i></div>
                <div className="number">{dashboardData.metrics?.active_bookings || 0}</div>
                <div className="label">Active Bookings</div>
              </div>
              <div className="stat-card">
                <div className="icon purple"><i className="fas fa-user-friends"></i></div>
                <div className="number">{dashboardData.metrics?.tenant_count || 0}</div>
                <div className="label">Active Tenants</div>
              </div>
              <div className="stat-card">
                <div className="icon"><i className="fas fa-chart-line"></i></div>
                <div className="number">₦{dashboardData.metrics?.monthly_rent || 0}</div>
                <div className="label">Monthly Revenue</div>
              </div>
              <div className="stat-card">
                <div className="icon"><i className="fas fa-percent"></i></div>
                <div className="number">{dashboardData.metrics?.collection_rate || 0}%</div>
                <div className="label">Collection Rate</div>
              </div>
              <div className="stat-card">
                <div className="icon pink"><i className="fas fa-home"></i></div>
                <div className="number">{dashboardData.metrics?.vacant_rooms || 0}</div>
                <div className="label">Vacant Rooms</div>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="card">
              <h3><i className="fas fa-calendar-plus purple"></i> Recent Bookings</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Tenant</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {dashboardData.recent_bookings?.map((booking, idx) => (
                      <tr key={idx}>
                        <td>{booking.tenant}</td>
                        <td>{booking.room}</td>
                        <td>{booking.check_in}</td>
                        <td>{booking.check_out}</td>
                        <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Check-ins */}
            <div className="card">
              <h3><i className="fas fa-sign-in-alt green"></i> Upcoming Check-ins (next 7 days)</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Tenant</th><th>Room</th><th>Check-in</th><th>Nights</th></tr>
                  </thead>
                  <tbody>
                    {dashboardData.upcoming_checkins?.map((checkin, idx) => (
                      <tr key={idx}>
                        <td>{checkin.tenant}</td>
                        <td>{checkin.room}</td>
                        <td>{checkin.check_in}</td>
                        <td>{checkin.nights}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Room Availability */}
            <div className="card">
              <h3><i className="fas fa-bed yellow"></i> Room Availability</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Room</th><th>Type</th><th>Rate (Daily)</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {dashboardData.room_availability?.map((room, idx) => (
                      <tr key={idx}>
                        <td>{room.room}</td>
                        <td>{room.type}</td>
                        <td>{room.rate}</td>
                        <td><span className={`badge badge-${room.status}`}>{room.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Rent Payments */}
            <div className="card">
              <h3><i className="fas fa-credit-card"></i> Recent Rent Payments</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Tenant</th><th>Unit/Room</th><th>Amount</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {dashboardData.recent_payments?.map((payment, idx) => (
                      <tr key={idx}>
                        <td>{payment.tenant}</td>
                        <td>{payment.unit}</td>
                        <td>{payment.amount}</td>
                        <td>{payment.date}</td>
                        <td><span className={`badge badge-${payment.status}`}>{payment.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expiring Leases */}
            <div className="card">
              <h3><i className="fas fa-clock"></i> Expiring Leases (next 30 days)</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Tenant</th><th>Unit</th><th>End Date</th><th>Days Left</th></tr>
                  </thead>
                  <tbody>
                    {dashboardData.expiring_leases?.map((lease, idx) => (
                      <tr key={idx}>
                        <td>{lease.tenant}</td>
                        <td>{lease.unit}</td>
                        <td>{lease.end_date}</td>
                        <td>{lease.days_left}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tenant Dashboard */}
        {role === 'tenant' && (
          <div className="role-section active">
            {/* Check if tenant has a profile */}
            {dashboardData.has_tenant === false ? (
              <div className="card">
                <p style={{ color: '#8888a0', textAlign: 'center', padding: '20px' }}>
                  {dashboardData.message || 'No tenant profile found.'}
                </p>
              </div>
            ) : (
              <>
                {/* Stats Grid */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="icon"><i className="fas fa-calendar-check"></i></div>
                    <div className="number">{dashboardData.stats?.months_active || 0}</div>
                    <div className="label">Months Active</div>
                  </div>
                  <div className="stat-card">
                    <div className="icon"><i className="fas fa-money-bill-wave"></i></div>
                    <div className="number">₦{dashboardData.stats?.total_paid || 0}</div>
                    <div className="label">Total Paid</div>
                  </div>
                  <div className="stat-card">
                    <div className="icon"><i className="fas fa-check-circle green"></i></div>
                    <div className="number">{dashboardData.stats?.payments_count || 0}</div>
                    <div className="label">Payments</div>
                  </div>
                  <div className="stat-card">
                    <div className="icon"><i className="fas fa-percent"></i></div>
                    <div className="number">{dashboardData.stats?.on_time_rate || 0}%</div>
                    <div className="label">On‑time Rate</div>
                  </div>
                  <div className="stat-card">
                    <div className="icon purple"><i className="fas fa-bed"></i></div>
                    <div className="number">{dashboardData.stats?.bookings_made || 0}</div>
                    <div className="label">Bookings Made</div>
                  </div>
                  <div className="stat-card">
                    <div className="icon yellow"><i className="fas fa-star"></i></div>
                    <div className="number">{dashboardData.stats?.average_rating || 0}</div>
                    <div className="label">Average Rating</div>
                  </div>
                </div>

                {/* Current Lease */}
                <div className="card">
                  <h3><i className="fas fa-file-signature"></i> Current Lease</h3>
                  <div className="tenant-detail">
                    <div className="item">
                      <span className="label">Unit</span>
                      <div className="value">{dashboardData.lease?.unit || 'N/A'}</div>
                    </div>
                    <div className="item">
                      <span className="label">Monthly Rent</span>
                      <div className="value">₦{dashboardData.lease?.monthly_rent || 0}</div>
                    </div>
                    <div className="item">
                      <span className="label">Start Date</span>
                      <div className="value">{dashboardData.lease?.start_date || 'N/A'}</div>
                    </div>
                    <div className="item">
                      <span className="label">End Date</span>
                      <div className="value">{dashboardData.lease?.end_date || 'N/A'}</div>
                    </div>
                    <div className="item">
                      <span className="label">Status</span>
                      <div className="value"><span className="badge badge-active">{dashboardData.lease?.status || 'N/A'}</span></div>
                    </div>
                    <div className="item">
                      <span className="label">Days Remaining</span>
                      <div className="value">{dashboardData.lease?.days_remaining || 0}</div>
                    </div>
                  </div>
                </div>

                {/* Upcoming Payment */}
                <div className="card">
                  <h3><i className="fas fa-hourglass-half yellow"></i> Upcoming Payment</h3>
                  <div className="row">
                    <span className="label">Due Date</span>
                    <span className="value">{dashboardData.upcoming_payment?.due_date || 'N/A'}</span>
                  </div>
                  <div className="row">
                    <span className="label">Amount</span>
                    <span className="value">₦{dashboardData.upcoming_payment?.amount || 0}</span>
                  </div>
                  <div className="row">
                    <span className="label">Days Until Due</span>
                    <span className="value">{dashboardData.upcoming_payment?.days_until || 0}</span>
                  </div>
                </div>

                {/* My Bookings */}
                <div className="card">
                  <h3><i className="fas fa-calendar-check purple"></i> My Bookings</h3>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr></thead>
                      <tbody>
                        {dashboardData.my_bookings?.map((booking, idx) => (
                          <tr key={idx}>
                            <td>{booking.room}</td>
                            <td>{booking.check_in}</td>
                            <td>{booking.check_out}</td>
                            <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Payment History */}
                <div className="card">
                  <h3><i className="fas fa-history"></i> Payment History</h3>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
                      <tbody>
                        {dashboardData.payment_history?.map((payment, idx) => (
                          <tr key={idx}>
                            <td>{payment.date}</td>
                            <td>₦{payment.amount}</td>
                            <td>{payment.method}</td>
                            <td><span className={`badge badge-${payment.status}`}>{payment.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;