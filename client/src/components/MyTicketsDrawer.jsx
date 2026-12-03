import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

const formatShowDate = (ticket) => {
  if (ticket.showDate) {
    const parsed = new Date(`${ticket.showDate}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? ticket.showDate
      : parsed.toLocaleDateString('en-IN');
  }
  return new Date(ticket.createdAt).toLocaleDateString('en-IN');
};

export default function MyTicketsDrawer({ isOpen, onClose, user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !user?.id) return;
    setLoading(true);
    axios
      .get(`${API_URL}/api/bookings/user/${user.id}`)
      .then((res) => setTickets(res.data))
      .catch((err) => console.error('Failed to load tickets:', err))
      .finally(() => setLoading(false));
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>
            <i className="bx bxs-coupon" style={{ color: 'var(--main-color)' }}></i> My Tickets ({tickets.length})
          </h2>
          <button className="close-icon" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="drawer-body">
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
              Loading your tickets...
            </p>
          ) : tickets.length === 0 ? (
            <div className="drawer-empty">
              <i className="bx bx-coupon"></i>
              <p>No bookings yet.</p>
              <span>Book a movie while signed in and your digital passes will appear here.</span>
            </div>
          ) : (
            tickets.map((ticket) => (
              <div className="history-ticket" key={ticket._id}>
                <div className="history-ticket-top">
                  {ticket.movieId?.posterUrl && (
                    <img src={ticket.movieId.posterUrl} alt={ticket.movieId.title} />
                  )}
                  <div>
                    <h4>{ticket.movieId?.title || 'Movie'}</h4>
                    <span className="ticket-code">{ticket.bookingCode}</span>
                    <p>{ticket.showtime} • Seats: <strong>{ticket.seats.join(', ')}</strong></p>
                  </div>
                </div>
                <div className="history-ticket-bottom">
                  <span>Show: {formatShowDate(ticket)}</span>
                  <strong>Paid ₹{ticket.totalPrice}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}