import React, { useState } from 'react';

const SearchFilters = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    q: '',
    city: '',
    state: '',
    property_type: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    radius: 10,
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [location, setLocation] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const searchFilters = { ...filters };
    if (location) {
      searchFilters.lat = location.lat;
      searchFilters.lng = location.lng;
    }
    onFilterChange(searchFilters);
  };

  const handleClear = () => {
    setFilters({
      q: '',
      city: '',
      state: '',
      property_type: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      radius: 10,
    });
    setLocation(null);
    onFilterChange({});
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          const searchFilters = { ...filters, lat: pos.coords.latitude, lng: pos.coords.longitude };
          onFilterChange(searchFilters);
        },
        (err) => console.error('Geolocation error:', err)
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  return (
    <div className="search-filters">
      <form onSubmit={handleSearch}>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            name="q"
            placeholder="Search city, address, name..."
            value={filters.q}
            onChange={handleChange}
            className="flex-1 min-w-[200px] px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
          />
          <select 
            name="property_type" 
            value={filters.property_type} 
            onChange={handleChange}
            className="px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
          >
            <option value="">All Types</option>
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="hotel">Hotel</option>
            <option value="condo">Condo</option>
            <option value="commercial">Commercial</option>
          </select>
          <button type="submit" className="btn btn-primary">Search</button>
          <button type="button" className="btn btn-outline" onClick={handleClear}>Clear</button>
          <button type="button" className="btn btn-outline" onClick={() => setShowAdvanced(!showAdvanced)}>
            <i className="fas fa-sliders-h"></i> Filters
          </button>
          <button type="button" className="btn btn-outline" onClick={getLocation}>
            <i className="fas fa-map-marker-alt"></i> Near Me
          </button>
        </div>

        {showAdvanced && (
          <div className="advanced-filters grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 p-3 border border-[#2a2a35] rounded-lg">
            <div>
              <label className="block text-sm text-gray-400">City</label>
              <input 
                type="text" 
                name="city" 
                value={filters.city} 
                onChange={handleChange} 
                placeholder="City"
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400">State</label>
              <input 
                type="text" 
                name="state" 
                value={filters.state} 
                onChange={handleChange} 
                placeholder="State"
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400">Min Price</label>
              <input 
                type="number" 
                name="min_price" 
                value={filters.min_price} 
                onChange={handleChange} 
                placeholder="0"
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400">Max Price</label>
              <input 
                type="number" 
                name="max_price" 
                value={filters.max_price} 
                onChange={handleChange} 
                placeholder="1000000"
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400">Min Rating</label>
              <select 
                name="min_rating" 
                value={filters.min_rating} 
                onChange={handleChange}
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="">Any</option>
                <option value="1">1★ & up</option>
                <option value="2">2★ & up</option>
                <option value="3">3★ & up</option>
                <option value="4">4★ & up</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400">Radius (km)</label>
              <input 
                type="number" 
                name="radius" 
                value={filters.radius} 
                onChange={handleChange} 
                placeholder="10"
                className="w-full px-4 py-2 bg-[#0e0e16] border border-[#2a2a35] rounded-lg text-white focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchFilters;