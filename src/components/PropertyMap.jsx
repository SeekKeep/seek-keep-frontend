import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const defaultIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div style="background:#60a5fa;width:14px;height:14px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const selectedIcon = L.divIcon({
  className: 'custom-marker-selected',
  html: '<div style="background:#4ade80;width:20px;height:20px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 12px rgba(74,222,128,0.5);"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const FlyTo = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.flyTo(center, 15, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
};

const PropertyMap = ({ properties, onSelect, selectedId }) => {
  const mapRef = useRef();
  const [mapCenter, setMapCenter] = useState([6.5244, 3.3792]); // Default: Lagos

  // Default center (Lagos, Nigeria)
  const defaultCenter = [6.5244, 3.3792];
  
  // Find properties with valid coordinates
  const propertiesWithCoords = properties.filter(p => p.latitude && p.longitude);
  
  // Find center: use first property with coordinates or default
  useEffect(() => {
    if (propertiesWithCoords.length > 0) {
      const first = propertiesWithCoords[0];
      setMapCenter([parseFloat(first.latitude), parseFloat(first.longitude)]);
    } else {
      setMapCenter(defaultCenter);
    }
  }, [properties]);

  // Find selected property to fly to
  const selectedProperty = properties.find(p => p.id === selectedId);
  const flyToCenter = selectedProperty && selectedProperty.latitude && selectedProperty.longitude
    ? [parseFloat(selectedProperty.latitude), parseFloat(selectedProperty.longitude)]
    : null;

  const handleMarkerClick = (property) => {
    if (onSelect) {
      onSelect(property);
    }
  };

  return (
    <div className="map-wrapper" style={{ height: '100%', width: '100%', minHeight: '400px' }}>
      <MapContainer
        center={mapCenter}
        zoom={12}
        style={{ height: '100%', width: '100%', minHeight: '400px' }}
        whenCreated={(map) => { mapRef.current = map; }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <FlyTo center={flyToCenter} />
        
        {propertiesWithCoords.map((property) => {
          const isSelected = property.id === selectedId;
          const position = [parseFloat(property.latitude), parseFloat(property.longitude)];
          
          return (
            <Marker
              key={property.id}
              position={position}
              icon={isSelected ? selectedIcon : defaultIcon}
              eventHandlers={{ 
                click: () => handleMarkerClick(property)
              }}
            >
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <strong>{property.name}</strong><br />
                  {property.address}<br />
                  {property.price && <span style={{ color: '#4ade80' }}>₦{property.price.toLocaleString()}</span>}
                </div>
              </Popup>
            </Marker>
          );
        })}
        
        {/* Show message if no coordinates */}
        {propertiesWithCoords.length === 0 && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(22,22,31,0.95)',
            padding: '20px 30px',
            borderRadius: '12px',
            border: '1px solid #2a2a35',
            textAlign: 'center',
            color: '#8888a0',
            zIndex: 1000
          }}>
            <i className="fas fa-map-pin" style={{ fontSize: '32px', color: '#4a4a5a', display: 'block', marginBottom: '8px' }}></i>
            <p style={{ margin: 0 }}>No properties have location data</p>
            <p style={{ fontSize: '13px', margin: '4px 0 0 0' }}>Add latitude/longitude to properties to show them on the map</p>
          </div>
        )}
      </MapContainer>
    </div>
  );
};

export default PropertyMap;