import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProperties, deleteProperty } from '../api/properties';
import PropertyList from '../components/properties/PropertyList';
import PropertyDetail from '../components/properties/PropertyDetail';
import PropertyForm from '../components/properties/PropertyForm';
import UnitsTable from '../components/properties/UnitsTable';
import RoomsTable from '../components/properties/RoomsTable';
import BookingsTable from '../components/properties/BookingsTable';
import AvailabilityCalendar from '../components/properties/AvailabilityCalendar';
import Settings from '../components/properties/Settings';
import TenantPropertyView from '../components/properties/TenantPropertyView';
import './PropertiesPage.css';

const PropertiesPage = () => {
  const { user, isLandlord, isTenant } = useAuth();

  // Determine initial role based on available roles
  const getInitialRole = () => {
    if (isLandlord) return 'landlord';
    if (isTenant) return 'tenant';
    return null;
  };

  const [currentRole, setCurrentRole] = useState(getInitialRole);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProperty, setEditingProperty] = useState(null);
  const [stats, setStats] = useState({
    totalProperties: 0,
    totalUnits: 0,
    totalRooms: 0,
    activeBookings: 0,
    monthlyRevenue: 0,
    occupancyRate: 0,
  });

  // Sync currentRole when isLandlord or isTenant changes
  useEffect(() => {
    if (isLandlord) {
      setCurrentRole('landlord');
    } else if (isTenant) {
      setCurrentRole('tenant');
    } else {
      setCurrentRole(null);
    }
  }, [isLandlord, isTenant]);

  const showSwitcher = isLandlord && isTenant;

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getProperties();
      console.log('Properties API response:', response.data);
      
      let data = [];
      if (response.data && response.data.data) {
        data = response.data.data;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && response.data.results) {
        data = response.data.results;
      }
      
      setProperties(data);
      setStats({
        totalProperties: data.length,
        totalUnits: data.reduce((sum, p) => sum + (p.total_units || 0), 0),
        totalRooms: data.reduce((sum, p) => sum + (p.total_rooms || 0), 0),
        activeBookings: data.reduce((sum, p) => sum + (p.active_bookings || 0), 0),
        monthlyRevenue: data.reduce((sum, p) => sum + parseFloat(p.monthly_rent || 0), 0),
        occupancyRate: data.length > 0 ? Math.round(data.reduce((sum, p) => sum + (p.occupancy_rate || 0), 0) / data.length) : 0,
      });
    } catch (err) {
      console.error('Failed to fetch properties:', err);
      setError(err.response?.data?.message || 'Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLandlord) {
      fetchProperties();
    }
  }, [isLandlord, fetchProperties]);

  const handleSelectProperty = (property) => {
    setSelectedProperty(property);
    setEditingProperty(null);
    setActiveTab('detail');
  };

  const handleEditProperty = (property) => {
    setEditingProperty(property);
    setActiveTab('add');
  };

  const handlePropertySaved = (savedProperty) => {
    fetchProperties();
    setEditingProperty(null);
    setActiveTab('list');
    if (savedProperty && savedProperty.id) {
      setSelectedProperty(savedProperty);
    }
  };

  const handlePropertyDeleted = async (propertyId) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      try {
        await deleteProperty(propertyId);
        fetchProperties();
        if (selectedProperty && selectedProperty.id === propertyId) {
          setSelectedProperty(null);
          setActiveTab('list');
        }
      } catch (err) {
        console.error('Delete failed:', err);
        alert('Failed to delete property. Please try again.');
      }
    }
  };

  const handleAddNew = () => {
    setEditingProperty(null);
    setActiveTab('add');
  };

  const renderLandlordTabs = () => {
    const tabs = [
      { key: 'list', label: 'Properties', icon: 'fa-list', count: properties.length },
      { key: 'detail', label: 'Detail', icon: 'fa-building' },
      { key: 'add', label: 'Add / Edit', icon: 'fa-plus' },
      { key: 'units', label: 'Units', icon: 'fa-door-open' },
      { key: 'rooms', label: 'Rooms', icon: 'fa-bed' },
      { key: 'bookings', label: 'Bookings', icon: 'fa-calendar-check', count: stats.activeBookings },
      { key: 'availability', label: 'Availability', icon: 'fa-calendar-alt' },
      { key: 'settings', label: 'Settings', icon: 'fa-cog' },
    ];

    const hasProperty = !!selectedProperty;
    const disabledTabs = ['detail', 'units', 'rooms', 'availability', 'settings'];

    return (
      <div className="tabs">
        {tabs.map((tab) => {
          const isDisabled = !hasProperty && disabledTabs.includes(tab.key);
          return (
            <div
              key={tab.key}
              className={`tab ${activeTab === tab.key ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
              onClick={() => {
                if (isDisabled) return;
                if (tab.key === 'add') {
                  handleAddNew();
                } else {
                  setActiveTab(tab.key);
                }
              }}
              style={isDisabled ? { cursor: 'not-allowed', opacity: 0.5 } : {}}
            >
              <i className={`fas ${tab.icon}`}></i> {tab.label}
              {tab.count !== undefined && <span className="count">{tab.count}</span>}
            </div>
          );
        })}
      </div>
    );
  };

  const renderLandlordContent = () => {
    switch (activeTab) {
      case 'list':
        return (
          <PropertyList
            properties={properties}
            loading={loading}
            error={error}
            onSelect={handleSelectProperty}
            onDelete={handlePropertyDeleted}
            onEdit={handleEditProperty}
            onRefresh={fetchProperties}
          />
        );
      case 'detail':
        return selectedProperty ? (
          <PropertyDetail property={selectedProperty} onBack={() => setActiveTab('list')} />
        ) : (
          <div className="empty">Select a property to view details.</div>
        );
      case 'add':
        return (
          <PropertyForm
            property={editingProperty}
            onSave={handlePropertySaved}
            onCancel={() => setActiveTab('list')}
          />
        );
      case 'units':
        return <UnitsTable propertyId={selectedProperty?.id} />;
      case 'rooms':
        return <RoomsTable propertyId={selectedProperty?.id} />;
      case 'bookings':
        return <BookingsTable propertyId={selectedProperty?.id} />;
      case 'availability':
        return <AvailabilityCalendar roomId={selectedProperty?.id} />;
      case 'settings':
        return <Settings propertyId={selectedProperty?.id} onSave={handlePropertySaved} />;
      default:
        return null;
    }
  };

  const renderTenantView = () => <TenantPropertyView />;

  // ----- PRIORITY: Landlord always wins -----
  const renderContent = () => {
    // If both roles exist, use the selected role; otherwise force the only available role
    const roleToShow = (isLandlord && isTenant) ? currentRole : (isLandlord ? 'landlord' : 'tenant');

    if (roleToShow === 'landlord') {
      return (
        <>
          {renderLandlordTabs()}
          <div className="tab-content-wrapper">{renderLandlordContent()}</div>
        </>
      );
    } else {
      return renderTenantView();
    }
  };

  // No valid role
  if (!isLandlord && !isTenant) {
    return <div className="properties-container"><div className="error">You don't have any roles assigned.</div></div>;
  }

  // If we have a role but currentRole is null (should not happen), fallback
  if (!currentRole && (isLandlord || isTenant)) {
    return <div className="properties-container"><div className="error">Unable to determine your role. Please refresh.</div></div>;
  }

  return (
    <div className="properties-container">
      {/* Top Bar */}
      <div className="top-bar">
        <div className="brand">
          <i className="fas fa-key"></i> Seek<span style={{ color: '#60a5fa' }}>Keep</span>
        </div>
        <div className="top-actions">
          {isLandlord && (
            <button className="btn btn-primary" onClick={handleAddNew}>
              <i className="fas fa-plus"></i> Add Property
            </button>
          )}
          <a href="/dashboard" className="btn btn-outline">
            <i className="fas fa-arrow-left"></i> Dashboard
          </a>
        </div>
      </div>

      {/* Role Switcher – only when both roles exist */}
      {showSwitcher && (
        <div className="role-switcher">
          <button
            className={`role-btn ${currentRole === 'landlord' ? 'active' : ''}`}
            onClick={() => setCurrentRole('landlord')}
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

      {/* Stats Bar (Landlord only) */}
      {isLandlord && (currentRole === 'landlord' || !isTenant) && (
        <div className="stats-bar">
          <div className="stat-item"><div className="num">{stats.totalProperties}</div><div className="label">Properties</div></div>
          <div className="stat-item"><div className="num">{stats.totalUnits}</div><div className="label">Units</div></div>
          <div className="stat-item"><div className="num">{stats.totalRooms}</div><div className="label">Rooms</div></div>
          <div className="stat-item"><div className="num">{stats.activeBookings}</div><div className="label">Bookings</div></div>
          <div className="stat-item"><div className="num">₦{stats.monthlyRevenue.toLocaleString()}</div><div className="label">Monthly Revenue</div></div>
          <div className="stat-item"><div className="num">{stats.occupancyRate}%</div><div className="label">Occupancy</div></div>
        </div>
      )}

      {/* Search Bar (Landlord only) */}
      {isLandlord && (currentRole === 'landlord' || !isTenant) && (
        <div className="search-bar">
          <input type="text" placeholder="Search properties..." />
          <select>
            <option value="">All Types</option>
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="hotel">Hotel</option>
            <option value="commercial">Commercial</option>
          </select>
          <select>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
          <button className="btn btn-primary"><i className="fas fa-search"></i> Search</button>
          <button className="btn btn-outline">Clear</button>
        </div>
      )}

      {/* Content */}
      {renderContent()}
    </div>
  );
};

export default PropertiesPage;