// src/components/properties/RoomsTable.jsx
import React, { useState, useEffect } from 'react';
import { getRooms, deleteRoom } from '../../api/properties';
import RoomForm from './RoomForm';

const RoomsTable = ({ propertyId }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const fetchRooms = async () => {
    if (!propertyId) {
      setLoading(false);
      return;
    }
    try {
      const params = propertyId ? { property_id: propertyId } : {};
      const response = await getRooms(params);
      setRooms(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch rooms', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [propertyId]);

  const handleAdd = () => {
    setEditingRoom(null);
    setShowForm(true);
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    fetchRooms();
  };

  const handleDelete = async (roomId) => {
    if (window.confirm('Delete this room?')) {
      await deleteRoom(roomId);
      fetchRooms();
    }
  };

  if (!propertyId) {
    return <div className="empty">Select a property to view its rooms.</div>;
  }

  if (loading) return <div className="loading">Loading rooms...</div>;

  return (
    <div className="card">
      <h3>
        <i className="fas fa-bed"></i> Rooms
        <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={handleAdd}>
          <i className="fas fa-plus"></i> Add Room
        </button>
      </h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Room</th><th>Type</th><th>Rate (Daily)</th><th>Rate (Monthly)</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rooms.length === 0 ? (
              <tr><td colSpan="6" className="empty">No rooms found.</td></tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.id}>
                  <td><strong>{room.room_number}</strong></td>
                  <td>{room.room_type}</td>
                  <td>₦{room.daily_rate?.toLocaleString() || 'N/A'}</td>
                  <td>₦{room.monthly_rate?.toLocaleString() || 'N/A'}</td>
                  <td><span className={`badge badge-${room.is_available ? 'available' : 'occupied'}`}>{room.is_available ? 'Available' : 'Occupied'}</span></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(room)}>
                      <i className="fas fa-edit"></i>
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(room.id)}>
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
        <RoomForm
          room={editingRoom}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default RoomsTable;