import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getLeases, createLease, updateLease, terminateLease } from '../api/rents';
import { getTenants } from '../api/tenants';
import LeaseList from '../components/leases/LeaseList';
import LeaseForm from '../components/leases/LeaseForm';
import LeaseDetail from '../components/leases/LeaseDetail';
import LeaseSettings from '../components/leases/LeaseSettings';
import TenantLeaseView from '../components/leases/TenantLeaseView';
import './LeasesPage.css';

const LeasesPage = () => {
  const { user, isLandlord, isTenant } = useAuth();
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState(isLandlord ? 'landlord' : 'tenant');
  const [leases, setLeases] = useState([]);
  const [selectedLease, setSelectedLease] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingLease, setEditingLease] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    expiringSoon: 0,
    terminated: 0,
    expired: 0,
  });

  const showSwitcher = isLandlord && isTenant;

  const fetchLeases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getLeases();
      const data = response.data.data || [];
      setLeases(data);
      // Compute stats
      const now = new Date();
      const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const active = data.filter(l => l.status === 'active');
      const expired = data.filter(l => l.status === 'expired');
      const terminated = data.filter(l => l.status === 'terminated');
      const pending = data.filter(l => l.status === 'pending');
      const expiringSoon = active.filter(l => new Date(l.end_date) <= thirtyDays);
      setStats({
        total: data.length,
        active: active.length,
        expiringSoon: expiringSoon.length,
        terminated: terminated.length,
        expired: expired.length,
        pending: pending.length,
      });
    } catch (err) {
      console.error('Failed to fetch leases:', err);
      setError(err.response?.data?.message || 'Failed to load leases.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTenants = useCallback(async () => {
    try {
      const response = await getTenants();
      setTenants(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch tenants:', err);
    }
  }, []);

  useEffect(() => {
    if (isLandlord) {
      fetchLeases();
      fetchTenants();
    }
  }, [isLandlord, fetchLeases, fetchTenants]);

  const handleSelectLease = (lease) => {
    setSelectedLease(lease);
    setEditingLease(null);
    setActiveTab('detail');
  };

  const handleEditLease = (lease) => {
    setEditingLease(lease);
    setActiveTab('create');
  };

  const handleLeaseSaved = () => {
    fetchLeases();
    setEditingLease(null);
    setActiveTab('list');
  };

  const handleLeaseDeleted = async (id) => {
    if (window.confirm('Terminate this lease?')) {
      await terminateLease(id);
      fetchLeases();
      if (selectedLease?.id === id) {
        setSelectedLease(null);
        setActiveTab('list');
      }
    }
  };

  const handleAddNew = () => {
    setEditingLease(null);
    setActiveTab('create');
  };

  const tabs = [
    { key: 'list', label: 'All Leases', icon: 'fa-list', count: leases.length },
    { key: 'create', label: 'Create Lease', icon: 'fa-plus' },
    { key: 'detail', label: 'Lease Detail', icon: 'fa-file-alt' },
    { key: 'settings', label: 'Settings', icon: 'fa-cog' },
  ];

  const renderLandlordContent = () => {
    switch (activeTab) {
      case 'list':
        return (
          <LeaseList
            leases={leases}
            loading={loading}
            error={error}
            onSelect={handleSelectLease}
            onDelete={handleLeaseDeleted}
            onEdit={handleEditLease}
            onRefresh={fetchLeases}
          />
        );
      case 'create':
        return (
          <LeaseForm
            lease={editingLease}
            tenants={tenants}
            onSave={handleLeaseSaved}
            onCancel={() => setActiveTab('list')}
          />
        );
      case 'detail':
        return selectedLease ? (
          <LeaseDetail
            lease={selectedLease}
            onBack={() => setActiveTab('list')}
            onEdit={() => handleEditLease(selectedLease)}
            onTerminate={handleLeaseDeleted}
          />
        ) : (
          <div className="empty">Select a lease to view details.</div>
        );
      case 'settings':
        return <LeaseSettings />;
      default:
        return null;
    }
  };

  if (!isLandlord && !isTenant) {
    return <div className="leases-container"><div className="error">No roles assigned.</div></div>;
  }

  if (!isLandlord && isTenant) {
    return <TenantLeaseView />;
  }

  return (
    <div className="leases-container">
      {/* Top Bar */}
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-file-signature"></i> Seek<span style={{ color: '#60a5fa' }}>Keep</span>
          <span style={{ fontSize: '14px', fontWeight: 400, color: '#8888a0', marginLeft: '8px' }}>Leases</span>
        </div>
        <div className="top-actions">
          {isLandlord && currentRole === 'landlord' && (
            <button className="btn btn-primary" onClick={handleAddNew}>
              <i className="fas fa-plus"></i> Create Lease
            </button>
          )}
          <a href="/dashboard" className="btn btn-outline">
            <i className="fas fa-arrow-left"></i> Dashboard
          </a>
        </div>
      </div>

      {/* Role Switcher */}
      {showSwitcher && (
        <div className="role-switcher">
          <button
            className={`role-btn ${currentRole === 'landlord' ? 'active' : ''}`}
            onClick={() => {
              setCurrentRole('landlord');
              fetchLeases();
              fetchTenants();
            }}
          >
            🏢 Landlord
          </button>
          <button
            className={`role-btn ${currentRole === 'tenant' ? 'active' : ''}`}
            onClick={() => setCurrentRole('tenant')}
          >
            👤 Tenant
          </button>
        </div>
      )}

      {/* Stats */}
      {currentRole === 'landlord' && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="icon"><i className="fas fa-file-signature"></i></div>
            <div className="num">{stats.total}</div>
            <div className="label">Total Leases</div>
          </div>
          <div className="stat-card">
            <div className="icon" style={{ color: '#4ade80' }}><i className="fas fa-check-circle"></i></div>
            <div className="num">{stats.active}</div>
            <div className="label">Active</div>
          </div>
          <div className="stat-card">
            <div className="icon" style={{ color: '#fbbf24' }}><i className="fas fa-clock"></i></div>
            <div className="num">{stats.expiringSoon}</div>
            <div className="label">Expiring Soon (30d)</div>
          </div>
          <div className="stat-card">
            <div className="icon" style={{ color: '#ef4444' }}><i className="fas fa-times-circle"></i></div>
            <div className="num">{stats.terminated}</div>
            <div className="label">Terminated</div>
          </div>
          <div className="stat-card">
            <div className="icon" style={{ color: '#8888a0' }}><i className="fas fa-calendar-alt"></i></div>
            <div className="num">{stats.expired}</div>
            <div className="label">Expired</div>
          </div>
        </div>
      )}

      {/* Tabs – Landlord */}
      {currentRole === 'landlord' && (
        <>
          <div className="tabs">
            {tabs.map(tab => (
              <div
                key={tab.key}
                className={`tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <i className={`fas ${tab.icon}`}></i> {tab.label}
                {tab.count !== undefined && <span className="count">{tab.count}</span>}
              </div>
            ))}
          </div>
          <div className="tab-content-wrapper">
            {renderLandlordContent()}
          </div>
        </>
      )}

      {/* Tenant view */}
      {currentRole === 'tenant' && <TenantLeaseView />}
    </div>
  );
};

export default LeasesPage;