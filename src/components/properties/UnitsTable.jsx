import React, { useState, useEffect } from 'react';
import { getUnits, deleteUnit } from '../../api/properties';
import UnitForm from './UnitForm';

const UnitsTable = ({ propertyId, onRefresh }) => {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);

  const fetchUnits = async () => {
    if (!propertyId) {
      setLoading(false);
      return;
    }
    try {
      const response = await getUnits(propertyId);
      setUnits(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch units', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, [propertyId]);

  const handleEdit = (unit) => {
    setEditingUnit(unit);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingUnit(null);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    fetchUnits();
    // Notify parent to refresh stats
    if (onRefresh) onRefresh();
  };

  const handleDelete = async (unitId) => {
    if (window.confirm('Delete this unit?')) {
      try {
        await deleteUnit(propertyId, unitId);
        fetchUnits();
        if (onRefresh) onRefresh();
      } catch (error) {
        console.error('Delete failed:', error);
        alert('Failed to delete unit.');
      }
    }
  };

  if (!propertyId) return <div className="empty">Select a property to view its units.</div>;
  if (loading) return <div className="loading">Loading units...</div>;

  return (
    <div className="card">
      <h3>
        <i className="fas fa-door-open"></i> Units
        <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={handleAdd}>
          <i className="fas fa-plus"></i> Add Unit
        </button>
      </h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Unit</th><th>Type</th><th>Beds</th><th>Baths</th><th>Rent</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {units.length === 0 ? (
              <tr><td colSpan="7" className="empty">No units found.</td></tr>
            ) : (
              units.map((unit) => (
                <tr key={unit.id}>
                  <td><strong>{unit.unit_number}</strong></td>
                  <td>{unit.unit_type}</td>
                  <td>{unit.bedrooms}</td>
                  <td>{unit.bathrooms}</td>
                  <td>₦{unit.rent_amount?.toLocaleString()}</td>
                  <td><span className={`badge badge-${unit.is_available ? 'vacant' : 'occupied'}`}>{unit.is_available ? 'Vacant' : 'Occupied'}</span></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(unit)}>
                      <i className="fas fa-edit"></i>
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(unit.id)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {showForm && (
        <UnitForm
          propertyId={propertyId}
          unit={editingUnit}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default UnitsTable;