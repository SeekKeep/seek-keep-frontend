import React, { useState } from 'react';

const LeaseList = ({ leases, loading, error, onSelect, onDelete, onEdit, onRefresh }) => {
  const [statusFilter, setStatusFilter] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('');
  const [search, setSearch] = useState('');

  const filtered = leases.filter(l => {
    const matchStatus = statusFilter ? l.status === statusFilter : true;
    const matchSearch = l.tenant?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.unit?.unit_number?.toLowerCase().includes(search.toLowerCase()) ||
      l.unit?.property_ref?.name?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Unique properties for filter
  const properties = [...new Set(leases.map(l => l.unit?.property_ref?.name).filter(Boolean))];

  if (loading) return <div className="loading">Loading leases...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
      <div className="card">
        <h3><i className="fas fa-filter"></i> Filter</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0' }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="terminated">Terminated</option>
            <option value="pending">Pending</option>
          </select>
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0' }}
          >
            <option value="">All Properties</option>
            {properties.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <input
            type="text"
            placeholder="Search tenant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0' }}
          />
          <button className="btn btn-primary btn-sm" onClick={() => onRefresh()}><i className="fas fa-search"></i> Filter</button>
          <button className="btn btn-outline btn-sm" onClick={() => { setStatusFilter(''); setPropertyFilter(''); setSearch(''); }}>Clear</button>
        </div>
      </div>
      <div className="card">
        <h3><i className="fas fa-file-signature"></i> All Leases</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tenant</th><th>Unit/Room</th><th>Property</th><th>Rent</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="8" className="empty">No leases found.</td></tr>
              ) : (
                filtered.map(l => (
                  <tr key={l.id}>
                    <td><strong>{l.tenant?.full_name}</strong></td>
                    <td>{l.unit?.unit_number}</td>
                    <td>{l.unit?.property_ref?.name}</td>
                    <td>₦{Number(l.monthly_rent).toLocaleString()}</td>
                    <td>{new Date(l.start_date).toLocaleDateString()}</td>
                    <td>{new Date(l.end_date).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${l.status}`}>{l.status}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => onSelect(l)}><i className="fas fa-eye"></i></button>
                      {l.status !== 'terminated' && l.status !== 'expired' && (
                        <button className="btn btn-outline btn-sm" onClick={() => onEdit(l)}><i className="fas fa-edit"></i></button>
                      )}
                      {l.status === 'active' && (
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(l.id)}><i className="fas fa-times"></i></button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default LeaseList;