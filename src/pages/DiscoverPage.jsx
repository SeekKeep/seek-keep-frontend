import React, { useState, useEffect, useCallback } from 'react';
import { getProperties } from '../api/discover';
import SearchFilters from '../components/SearchFilters';
import PropertyList from '../components/PropertyList';
import PropertyMap from '../components/PropertyMap';
import PropertyDetailPanel from '../components/PropertyDetailPanel';
import './DiscoverPage.css';

const DiscoverPage = () => {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});

  const fetchProperties = useCallback(async (params) => {
    setLoading(true);
    try {
      const response = await getProperties(params);
      let data = [];
      if (response.data && response.data.data) {
        data = response.data.data;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      setProperties(data);
    } catch (error) {
      console.error('Failed to fetch properties', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties(filters);
  }, [filters, fetchProperties]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setSelectedProperty(null);
  };

  const handleSelectProperty = (property) => {
    setSelectedProperty(property);
  };

  const handleCloseDetail = () => {
    setSelectedProperty(null);
  };

  return (
    <div className="discover-container">
      <div className="search-section">
        <SearchFilters onFilterChange={handleFilterChange} />
      </div>
      <div className="content-section">
        <div className="list-section">
          <PropertyList
            properties={properties}
            loading={loading}
            selectedId={selectedProperty?.id}
            onSelect={handleSelectProperty}
          />
        </div>
        <div className="map-section">
          <PropertyMap
            properties={properties}
            onSelect={handleSelectProperty}
            selectedId={selectedProperty?.id}
          />
        </div>
      </div>
      {selectedProperty && (
        <PropertyDetailPanel
          propertyId={selectedProperty.id}
          onClose={handleCloseDetail}
        />
      )}
    </div>
  );
};

export default DiscoverPage;