import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { API_URL } from '../config/api';

const parseShowDateTime = (ticket) => {
  let year, month, day;

  if (ticket.showDate && /^\d{4}-\d{2}-\d{2}$/.test(ticket.showDate)) {
    [year, month, day] = ticket.showDate.split('-').map(Number);
  } else {
    const created = new Date(ticket.createdAt);
    year = created.getFullYear();
    month = created.getMonth() + 1;
    day = created.getDate();
  }

  let hours = 23;
  let minutes = 59;

  if (ticket.showtime) {
    const match = ticket.showtime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      hours = parseInt(match[1], 10);
      minutes = parseInt(match[2], 10);
      const meridiem = match[3].toUpperCase();
      if (meridiem === 'PM' && hours !== 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
    }
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const showDayStart = new Date(year, month - 1, day, 0, 0, 0);
  const showStart = new Date(year, month - 1, day, hours, minutes, 0);
  const showExpiry = new Date(showStart.getTime() + 3 * 60 * 60 * 1000);

  const formattedDate = showStart.toLocaleDateString('en-IN');
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const isUpcoming = showDayStart.getTime() > todayStart.getTime();
  const isExpired = !isUpcoming && now.getTime() > showExpiry.getTime();
  const isActiveToday = !isUpcoming && !isExpired;

  return { formattedDate, isoDate, isUpcoming, isExpired, isActiveToday };
};

export default function MyTicketsDrawer({ isOpen, onClose, user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    if (!isOpen || !user?.id) {
      setSelectedTicket(null);
      return;
    }
    setLoading(true);
    axios
      .get(`${API_URL}/api/bookings/user/${user.id}`)
      .then((res) => setTickets(res.data))
      .catch((err) => console.error('Failed to load tickets:', err))
      .finally(() => setLoading(false));
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  const selectedMeta = selectedTicket ? parseShowDateTime(selectedTicket) : null;

  const qrPayload =
    selectedTicket && selectedMeta && !selectedMeta.isExpired
      ? JSON.stringify({
          code: selectedTicket.bookingCode,
          movie: selectedTicket.movieId?.title || 'Movie',
          showDate: selectedMeta.isoDate,
          showtime: selectedTicket.showtime,
          seats: selectedTicket.seats,
          total: selectedTicket.totalPrice,
          paymentMode: selectedTicket.paymentMode || 'UPI',
          paymentStatus: selectedTicket.paymentStatus || 'Paid',
        })
      : '';

  return (
    <>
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
              tickets.map((ticket) => {
                const { formattedDate, isUpcoming, isExpired } = parseShowDateTime(ticket);
                const badgeLabel = isUpcoming ? 'Upcoming' : isExpired ? 'Expired' : 'Active QR';
                const badgeStyle = isUpcoming
                  ? { background: 'rgba(250, 204, 21, 0.16)', color: '#facc15' }
                  : isExpired
                    ? { background: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)' }
                    : { background: 'rgba(34, 197, 94, 0.16)', color: '#22c55e' };

                return (
                  <div
                    className="history-ticket"
                    key={ticket._id}
                    onClick={() => setSelectedTicket(ticket)}
                    style={{ cursor: 'pointer' }}
                    title="Click to view ticket pass"
                  >
                    <div className="history-ticket-top">
                      {ticket.movieId?.posterUrl && (
                        <img src={ticket.movieId.posterUrl} alt={ticket.movieId.title} />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                          <h4>{ticket.movieId?.title || 'Movie'}</h4>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              padding: '0.18rem 0.5rem',
                              borderRadius: '999px',
                              ...badgeStyle,
                            }}
                          >
                            {badgeLabel}
                          </span>
                        </div>
                        <span className="ticket-code">{ticket.bookingCode}</span>
                        <p>{ticket.showtime} • Seats: <strong>{ticket.seats.join(', ')}</strong></p>
                      </div>
                    </div>
                    <div className="history-ticket-bottom">
                      <span>Show: {formattedDate}</span>
                      <strong>Paid ₹{ticket.totalPrice}</strong>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Portal QR Ticket Pop-up above all overlays */}
      {selectedTicket &&
        selectedMeta &&
        createPortal(
          <div
            className="modal-overlay"
            ref={(el) => {
              if (el) el.style.setProperty('z-index', '99999', 'important');
            }}
            onClick={() => setSelectedTicket(null)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2>{selectedTicket.movieId?.title || 'Movie Ticket'}</h2>
                  <p>
                    {selectedMeta.formattedDate} • {selectedTicket.showtime}
                  </p>
                </div>
                <button className="close-icon" onClick={() => setSelectedTicket(null)}>
                  <i className="bx bx-x"></i>
                </button>
              </div>

              <div className="ticket-stub">
                {selectedMeta.isActiveToday ? (
                  <>
                    <h3>
                      <i className="bx bxs-check-circle"></i> Valid Ticket Pass
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      QR valid today (<strong>{selectedMeta.formattedDate}</strong>) for the{' '}
                      <strong>{selectedTicket.showtime}</strong> show
                    </p>

                    <div className="qr-wrapper">
                      <QRCodeSVG
                        value={qrPayload}
                        size={135}
                        bgColor="#ffffff"
                        fgColor="#090a0f"
                        level="M"
                      />
                    </div>
                  </>
                ) : selectedMeta.isUpcoming ? (
                  <>
                    <h3 style={{ color: '#facc15' }}>
                      <i className="bx bxs-lock-alt"></i> Upcoming Ticket Pass
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      QR code is locked and will unlock on{' '}
                      <strong>{selectedMeta.formattedDate}</strong>
                    </p>

                    <div
                      className="qr-wrapper"
                      style={{ position: 'relative', overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          filter: 'blur(7px)',
                          opacity: 0.55,
                          pointerEvents: 'none',
                          userSelect: 'none',
                        }}
                      >
                        <QRCodeSVG
                          value={qrPayload}
                          size={135}
                          bgColor="#ffffff"
                          fgColor="#090a0f"
                          level="M"
                        />
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'rgba(9, 10, 15, 0.55)',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          textAlign: 'center',
                          padding: '0.5rem',
                          borderRadius: '10px',
                        }}
                      >
                        <i className="bx bxs-lock" style={{ fontSize: '1.2rem', color: '#facc15', marginBottom: '0.2rem' }}></i>
                        <span>Unlocks on {selectedMeta.formattedDate}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 style={{ color: '#ff6b6b' }}>
                      <i className="bx bx-time-five"></i> QR Code Expired
                    </h3>
                    <p
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-muted)',
                        marginBottom: '0.9rem',
                      }}
                    >
                      This QR pass was valid only on <strong>{selectedMeta.formattedDate}</strong> at{' '}
                      <strong>{selectedTicket.showtime}</strong>. Past ticket details are saved below.
                    </p>
                  </>
                )}

                <div className="ticket-details">
                  <div>
                    <span>BOOKING ID</span>
                    <strong>{selectedTicket.bookingCode}</strong>
                  </div>
                  <div>
                    <span>SHOW DATE</span>
                    <strong>{selectedMeta.formattedDate}</strong>
                  </div>
                  <div>
                    <span>SHOWTIME</span>
                    <strong>{selectedTicket.showtime}</strong>
                  </div>
                  <div>
                    <span>SEATS</span>
                    <strong>{selectedTicket.seats.join(', ')}</strong>
                  </div>
                  <div>
                    <span>PAYMENT</span>
                    <strong>
                      {selectedTicket.paymentMode || 'UPI'} • {selectedTicket.paymentStatus || 'Paid'}
                    </strong>
                  </div>
                  <div>
                    <span>TOTAL PAID</span>
                    <strong>₹{selectedTicket.totalPrice}</strong>
                  </div>
                </div>

                {selectedTicket.snacks?.length > 0 && (
                  <div className="ticket-snacks">
                    <span>SNACKS: </span>
                    {selectedTicket.snacks.map((s) => `${s.qty}x ${s.name}`).join(', ')}
                  </div>
                )}
              </div>

              <button
                className="btn"
                style={{ width: '100%' }}
                onClick={() => setSelectedTicket(null)}
              >
                Close
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}