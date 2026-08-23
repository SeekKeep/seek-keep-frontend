import React, { useState, useEffect } from 'react';
import { getBookings } from '../../api/properties';

const BookingsTable = ({ propertyId }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const params = propertyId ? { property_id: propertyId } : {};
        const response = await getBookings(params);
        setBookings(response.data.data || []);
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [propertyId]);

  if (loading) return <div className="loading">Loading bookings...</div>;

  return (
    <div className="card">
      <h3><i className="fas fa-calendar-check"></i> Bookings</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Tenant</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan="6" className="empty">No bookings found.</td></tr>
            ) : (
              bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.tenant?.full_name || 'N/A'}</td>
                  <td>{booking.room?.room_number || 'N/A'}</td>
                  <td>{booking.check_in}</td>
                  <td>{booking.check_out}</td>
                  <td>₦{booking.total_amount?.toLocaleString() || 'N/A'}</td>
                  <td><span className={`badge badge-${booking.status}`}>{booking.status}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingsTable;