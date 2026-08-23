import React, { useState } from 'react';

const TenantList = ({ tenants, loading, error, onSelect, onDelete, onEdit, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = tenants.filter(t => {
    const name = `${t.first_name} ${t.last_name}`.toLowerCase();
    const email = t.email?.toLowerCase() || '';
    const matchSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
    const matchStatus = statusFilter ? t.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  if (loading) return <div className="loading">Loading tenants...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
      <div className="card">
        <h3><i className="fas fa-filter"></i> Filter</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0', flex: 1 }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ background: '#0e0e16', border: '1px solid #2a2a35', borderRadius: '6px', padding: '6px 12px', color: '#e0e0e0' }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="past">Past</option>
            <option value="pending">Pending</option>
            <option value="evicted">Evicted</option>
          </select>
          <button className="btn btn-primary btn-sm" onClick={() => onRefresh()}><i className="fas fa-search"></i> Search</button>
          <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setStatusFilter(''); }}>Clear</button>
        </div>
      </div>

      <div className="card">
        <h3><i className="fas fa-users"></i> Tenants</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Unit/Room</th><th>Rent</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6" className="empty">No tenants found.</td></tr>
              ) : (
                filtered.map(t => {
                  const rental = t.current_rental;
                  const rentLabel = rental?.rate ? `₦${Number(rental.rate).toLocaleString()}` : '—';
                  const unitLabel = rental?.name || '—';
                  const hasUser = !!t.user;
                  return (
                    <tr key={t.id}>
                      <td>
                        <strong>
                          {t.full_name}
                          <span 
                            style={{
                              display: 'inline-block',
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              marginLeft: '8px',
                              background: hasUser ? '#4ade80' : '#fbbf24',
                              boxShadow: '0 0 4px rgba(0,0,0,0.3)',
                              verticalAlign: 'middle',
                            }}
                            title={hasUser ? 'Online tenant (linked to user)' : 'Offline tenant (no user account)'}
                          />
                        </strong>
                      </td>
                      <td>{t.email}</td>
                      <td>{unitLabel}</td>
                      <td>{rentLabel}</td>
                      <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => onSelect(t)}><i className="fas fa-eye"></i></button>
                        <button className="btn btn-outline btn-sm" onClick={() => onEdit(t)}><i className="fas fa-edit"></i></button>
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(t.id)}><i className="fas fa-trash"></i></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default TenantList;