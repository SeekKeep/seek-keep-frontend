import React, { useState, useEffect } from 'react';
import { getAvailabilityList } from '../../api/properties';

const AvailabilityCalendar = ({ roomId }) => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId) {
      setLoading(false);
      return;
    }
    const fetchAvailability = async () => {
      try {
        const response = await getAvailabilityList(roomId);
        setAvailability(response.data.data?.records || []);
      } catch (error) {
        console.error('Failed to fetch availability', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, [roomId]);

  if (!roomId) {
    return <div className="empty">Select a room to view availability.</div>;
  }

  if (loading) return <div className="loading">Loading availability...</div>;

  // Simple calendar display (mock for demo)
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const today = new Date().getDate();

  return (
    <div className="card">
      <h3><i className="fas fa-calendar-alt"></i> Availability Calendar</h3>
      <p style={{ color: '#8888a0', fontSize: '14px', marginBottom: '12px' }}>Room {roomId} – Standard</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center' }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <div key={day} style={{ fontSize: '11px', color: '#8888a0' }}>{day}</div>
        ))}
        {days.map((d) => {
          const isToday = d === today;
          const isAvailable = d % 3 !== 0 && d % 5 !== 0; // Mock: some days booked
          const bgColor = isAvailable ? '#1a3a2a' : '#3a2a1a';
          const color = isAvailable ? '#4ade80' : '#fbbf24';
          return (
            <div
              key={d}
              style={{
                background: bgColor,
                color: color,
                padding: '8px 0',
                borderRadius: '6px',
                fontSize: '13px',
                border: isToday ? '2px solid #60a5fa' : 'none',
              }}
            >
              {d}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '13px', color: '#8888a0' }}>
        <span><span style={{ display: 'inline-block', width: '12px', height: '12px', background: '#1a3a2a', borderRadius: '3px' }}></span> Available</span>
        <span><span style={{ display: 'inline-block', width: '12px', height: '12px', background: '#3a2a1a', borderRadius: '3px' }}></span> Booked</span>
        <span><span style={{ display: 'inline-block', width: '12px', height: '12px', background: '#2a2a2a', borderRadius: '3px' }}></span> Unavailable</span>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;