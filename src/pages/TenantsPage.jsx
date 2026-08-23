import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTenants, deleteTenant } from '../api/tenants';
import { getProperties } from '../api/properties';
import TenantList from '../components/tenants/TenantList';
import TenantForm from '../components/tenants/TenantForm';
import TenantDocuments from '../components/tenants/TenantDocuments';
import TenantApplications from '../components/tenants/TenantApplications';
import OfflineTenantManagement from '../components/tenants/OfflineTenantManagement';
import TenantDashboard from './TenantDashboard'; // 👈 NEW import
import './TenantsPage.css';

const TenantsPage = () => {
  const { user, isLandlord, isTenant } = useAuth();
  const navigate = useNavigate();

  // 👇 NEW: role state
  const [currentRole, setCurrentRole] = useState(isLandlord ? 'landlord' : 'tenant');

  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingTenant, setEditingTenant] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    past: 0,
    pending: 0,
    evicted: 0,
    applications: 0,
  });
  const [properties, setProperties] = useState([]);

  const showSwitcher = isLandlord && isTenant;

  const fetchTenants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getTenants();
      const data = response.data.data || [];
      setTenants(data);
      const meta = response.data.meta || {};
      setStats({
        total: data.length,
        active: meta.active_count || data.filter(t => t.status === 'active').length,
        past: meta.past_count || data.filter(t => t.status === 'past').length,
        pending: meta.pending_count || data.filter(t => t.status === 'pending').length,
        evicted: data.filter(t => t.status === 'evicted').length,
        applications: 0,
      });
    } catch (err) {
      console.error('Failed to fetch tenants:', err);
      setError(err.response?.data?.message || 'Failed to load tenants.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProperties = useCallback(async () => {
    try {
      const response = await getProperties();
      let data = [];
      if (response.data && response.data.data) data = response.data.data;
      else if (Array.isArray(response.data)) data = response.data;
      setProperties(data);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    }
  }, []);

  useEffect(() => {
    if (isLandlord) {
      fetchTenants();
      fetchProperties();
    }
  }, [isLandlord, fetchTenants, fetchProperties]);

  const handleSelectTenant = (tenant) => {
    navigate(`/tenants/${tenant.id}`);
  };

  const handleEditTenant = (tenant) => {
    setEditingTenant(tenant);
    setActiveTab('add');
  };

  const handleTenantSaved = () => {
    fetchTenants();
    setEditingTenant(null);
    setActiveTab('list');
  };

  const handleTenantDeleted = async (tenantId) => {
    if (window.confirm('Delete this tenant?')) {
      await deleteTenant(tenantId);
      fetchTenants();
      if (selectedTenant?.id === tenantId) {
        setSelectedTenant(null);
        setActiveTab('list');
      }
    }
  };

  const handleAddNew = () => {
    setEditingTenant(null);
    setActiveTab('add');
  };

  const tabs = [
    { key: 'list', label: 'All Tenants', icon: 'fa-list', count: tenants.length },
    { key: 'add', label: 'Add Tenant', icon: 'fa-user-plus' },
    { key: 'documents', label: 'Documents', icon: 'fa-file' },
    { key: 'applications', label: 'Applications', icon: 'fa-clipboard-list', count: stats.applications },
    { key: 'offline', label: 'Offline Mgmt', icon: 'fa-wifi-slash' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'list':
        return (
          <TenantList
            tenants={tenants}
            loading={loading}
            error={error}
            onSelect={handleSelectTenant}
            onDelete={handleTenantDeleted}
            onEdit={handleEditTenant}
            onRefresh={fetchTenants}
          />
        );
      case 'add':
        return (
          <TenantForm
            tenant={editingTenant}
            properties={properties}
            onSave={handleTenantSaved}
            onCancel={() => setActiveTab('list')}
          />
        );
      case 'documents':
        return <TenantDocuments tenantId={selectedTenant?.id} />;
      case 'applications':
        return <TenantApplications />;
      case 'offline':
        return <OfflineTenantManagement tenants={tenants} onRefresh={fetchTenants} />;
      default:
        return null;
    }
  };

  if (!isLandlord && !isTenant) {
    return <div className="tenants-container"><div className="error">No roles assigned.</div></div>;
  }

  // 👇 NEW: if only tenant role, show TenantDashboard
  if (!isLandlord && isTenant) {
    return <TenantDashboard />;
  }

  // 👇 Updated to conditionally render based on currentRole
  const renderLandlordView = () => (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="icon"><i className="fas fa-users"></i></div>
          <div className="num">{stats.total}</div>
          <div className="label">Total Tenants</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#4ade80' }}><i className="fas fa-check-circle"></i></div>
          <div className="num">{stats.active}</div>
          <div className="label">Active</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#8888a0' }}><i className="fas fa-user-slash"></i></div>
          <div className="num">{stats.past}</div>
          <div className="label">Past</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#fbbf24' }}><i className="fas fa-clock"></i></div>
          <div className="num">{stats.pending}</div>
          <div className="label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#ef4444' }}><i className="fas fa-user-times"></i></div>
          <div className="num">{stats.evicted}</div>
          <div className="label">Evicted</div>
        </div>
        <div className="stat-card">
          <div className="icon" style={{ color: '#60a5fa' }}><i className="fas fa-file-alt"></i></div>
          <div className="num">{stats.applications}</div>
          <div className="label">Applications</div>
        </div>
      </div>

      {/* Tabs */}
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
        {renderTabContent()}
      </div>
    </>
  );

  return (
    <div className="tenants-container">
      {/* Top Bar */}
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-users"></i> Seek<span style={{ color: '#60a5fa' }}>Keep</span>
          <span style={{ fontSize: '14px', fontWeight: 400, color: '#8888a0', marginLeft: '8px' }}>Tenants</span>
        </div>
        <div className="top-actions">
          {/* Show Add Tenant button only when landlord role */}
          {isLandlord && currentRole === 'landlord' && (
            <button className="btn btn-primary" onClick={handleAddNew}>
              <i className="fas fa-user-plus"></i> Add Tenant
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
              console.log('🟢 Switching to landlord');
              setCurrentRole('landlord');
              // Optionally refresh data when switching to landlord
              if (isLandlord) {
                fetchTenants();
                fetchProperties();
              }
            }}
          >
            🏢 Landlord
          </button>
          <button
            className={`role-btn ${currentRole === 'tenant' ? 'active' : ''}`}
            onClick={() => {
              console.log('🟢 Switching to tenant');
              setCurrentRole('tenant');
            }}
          >
            👤 Tenant
          </button>
        </div>
      )}

      {/* Conditional content */}
      {currentRole === 'landlord' ? renderLandlordView() : <TenantDashboard />}
    </div>
  );
};

export default TenantsPage;