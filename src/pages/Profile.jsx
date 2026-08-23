import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../api/auth';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import './Profile.css';

const Profile = () => {
  const { user, logout, isLandlord, isTenant, updateUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState('landlord');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [businessAddress, setBusinessAddress] = useState('');
  const [taxId, setTaxId] = useState('');
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [upgradeError, setUpgradeError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getProfile();
        console.log('Profile data:', response.data); // Debug: inspect response
        setProfileData(response.data);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const switchRole = (role) => {
    if (role !== currentRole) {
      setCurrentRole(role);
    }
  };

  const showSwitcher = isLandlord && isTenant;

  const handleUpgradeLandlord = async (e) => {
    e.preventDefault();
    setUpgradeLoading(true);
    setUpgradeError(null);
    try {
      const response = await api.post('/accounts/upgrade/landlord/', {
        business_address: businessAddress,
        tax_id: taxId,
      });
      const updatedUser = response.data.user;
      updateUser(updatedUser);
      setShowUpgradeModal(false);
      setBusinessAddress('');
      setTaxId('');
      const profileResponse = await getProfile();
      setProfileData(profileResponse.data);
    } catch (err) {
      setUpgradeError(err.response?.data?.error || 'Failed to upgrade');
    } finally {
      setUpgradeLoading(false);
    }
  };

  if (loading) return (
    <div className="profile-container">
      <div className="loading">Loading profile...</div>
    </div>
  );
  if (!profileData) return (
    <div className="profile-container">
      <div className="error">Failed to load profile</div>
    </div>
  );

  const { user: userInfo, landlord, tenant } = profileData;

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="brand">
            <i className="fas fa-key"></i> Seek<span style={{ color: '#60a5fa' }}>Keep</span>
          </div>
          <div className="top-actions">
            <Link to="/profile/edit" className="btn btn-outline">
              <i className="fas fa-edit"></i> Edit
            </Link>
            <button onClick={logout} className="btn btn-danger">
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </div>

        {/* User Card */}
        <div className="profile-card user-card">
          <div className="avatar">
            {userInfo.profile_picture ? (
              <img src={userInfo.profile_picture} alt="Profile" className="profile-img" />
            ) : (
              userInfo.full_name?.charAt(0) || userInfo.username.charAt(0)
            )}
          </div>
          <div className="user-info">
            <h2>{userInfo.full_name || userInfo.username}</h2>
            <div className="email">{userInfo.email}</div>
            <div className="roles">
              {isLandlord && <span className="role-badge landlord">Landlord</span>}
              {isTenant && <span className="role-badge tenant">Tenant</span>}
              <span className="role-badge verified">Verified</span>
            </div>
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

        {/* Landlord Section */}
        {(currentRole === 'landlord' || !showSwitcher) && (
          <div className="role-section">
            {isLandlord && landlord ? (
              <div className="profile-card">
                <h3 className="section-title"><i className="fas fa-building"></i> Landlord Profile</h3>
                <div className="detail-grid">
                  <div className="detail-item"><span className="label">Profile Picture</span><span className="value">
                    {userInfo.profile_picture ? <img src={userInfo.profile_picture} alt="Profile" className="profile-img" /> : 'N/A'}
                  </span></div>
                  <div className="detail-item"><span className="label">Full Name</span><span className="value">{userInfo.full_name || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Username</span><span className="value">{userInfo.username}</span></div>
                  <div className="detail-item"><span className="label">Email</span><span className="value">{userInfo.email}</span></div>
                  <div className="detail-item"><span className="label">Profession</span><span className="value">{userInfo.profession || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Business Address</span><span className="value">{landlord.business_address || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Tax ID</span><span className="value">{landlord.tax_id || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Total Properties</span><span className="value">{landlord.total_properties}</span></div>
                  <div className="detail-item"><span className="label">Phone Number</span><span className="value">{userInfo.phone_number || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Company Name</span><span className="value">{userInfo.company_name || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">NIN (last 4)</span><span className="value">{userInfo.nin_last_four || 'N/A'}</span></div>
                  <div className="detail-item"><span className="label">Total Units</span><span className="value">{landlord.total_units}</span></div>
                  <div className="detail-item"><span className="label">Email Verified</span><span className="value">{userInfo.email_verified ? '✅ Yes' : '❌ No'}</span></div>
                </div>
              </div>
            ) : (
              <div className="profile-card">
                <h3 className="section-title"><i className="fas fa-building"></i> Become a Landlord</h3>
                <p style={{ color: '#8888a0', marginBottom: '12px' }}>
                  Start managing properties by upgrading to a landlord account.
                </p>
                <button className="btn btn-primary" onClick={() => setShowUpgradeModal(true)}>
                  Become a Landlord
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tenant Section */}
        {(currentRole === 'tenant' || !showSwitcher) && (
          <div className="role-section">
            {isTenant ? (
              tenant && tenant.length > 0 ? (
                tenant.map((t, idx) => (
                  <div className="profile-card" key={idx}>
                    <h3 className="section-title">
                      <i className="fas fa-user"></i> Tenant Profile {tenant.length > 1 ? `#${idx+1}` : ''}
                    </h3>
                    <div className="detail-grid">
                      <div className="detail-item"><span className="label">Profile Picture</span><span className="value">
                        {userInfo.profile_picture ? <img src={userInfo.profile_picture} alt="Profile" className="profile-img" /> : 'N/A'}
                      </span></div>
                      <div className="detail-item"><span className="label">Full Name</span><span className="value">{t.full_name}</span></div>
                      <div className="detail-item"><span className="label">Username</span><span className="value">{userInfo.username}</span></div>
                      <div className="detail-item"><span className="label">Email</span><span className="value">{t.email}</span></div>
                      <div className="detail-item"><span className="label">Date of Birth</span><span className="value">{t.date_of_birth || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Profession</span><span className="value">{userInfo.profession || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Phone</span><span className="value">{t.phone || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Alternate Phone</span><span className="value">{t.alternate_phone || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Marital Status</span><span className="value">{userInfo.marital_status || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Email Verified</span><span className="value">{userInfo.email_verified ? '✅ Yes' : '❌ No'}</span></div>
                      <div className="detail-item"><span className="label">Employer</span><span className="value">{t.employer || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Employment Status</span><span className="value">{t.employment_status || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Annual Income</span><span className="value">{t.annual_income || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Emergency Contact</span><span className="value">{t.emergency_contact_name || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Emergency Phone</span><span className="value">{t.emergency_contact_phone || 'N/A'}</span></div>
                      <div className="detail-item"><span className="label">Emergency Relation</span><span className="value">{t.emergency_contact_relation || 'N/A'}</span></div>
                    </div>
                    {t.current_rental && (
                      <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #2a2a35' }}>
                        <span className="label" style={{ color: '#8888a0' }}>Current Rental: </span>
                        <span className="value" style={{ color: '#e0e0e0' }}>
                          {t.current_rental.type} {t.current_rental.unit_number || t.current_rental.room_number}
                          {t.current_rental.property_name && ` – ${t.current_rental.property_name}`}
                        </span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="profile-card">
                  <h3 className="section-title"><i className="fas fa-user"></i> Tenant Profile</h3>
                  <p style={{ color: '#8888a0', marginBottom: '12px' }}>
                    You are registered as a tenant, but no tenant profile has been created yet. Please contact your landlord to set up your profile.
                  </p>
                </div>
              )
            ) : (
              <div className="profile-card">
                <h3 className="section-title"><i className="fas fa-user"></i> Become a Tenant</h3>
                <p style={{ color: '#8888a0', marginBottom: '12px' }}>
                  To become a tenant, you need to be added by a landlord or apply for a property.
                </p>
                <button className="btn btn-outline" disabled>Coming Soon</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="modal-overlay" onClick={() => setShowUpgradeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Become a Landlord</h3>
            <form onSubmit={handleUpgradeLandlord}>
              <div className="form-group">
                <label>Business Address</label>
                <textarea
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  required
                  placeholder="Enter your business address"
                />
              </div>
              <div className="form-group">
                <label>Tax ID (optional)</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="Enter your tax ID"
                />
              </div>
              {upgradeError && <div className="error">{upgradeError}</div>}
              <div className="modal-actions">
                <button type="button" onClick={() => setShowUpgradeModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={upgradeLoading}>
                  {upgradeLoading ? 'Upgrading...' : 'Upgrade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;