import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { API_URL } from '../config/api';

const DEFAULT_VENUE = 'INOX Megaplex: Inorbit Mall, Malad (W)';

const getTicketDateState = (ticket) => {
  let year, month, day;

  if (ticket.showDate && /^\d{4}-\d{2}-\d{2}/.test(ticket.showDate)) {
    [year, month, day] = ticket.showDate.slice(0, 10).split('-').map(Number);
  } else if (ticket.showDate && /^\d{2}[/-]\d{2}[/-]\d{4}$/.test(ticket.showDate)) {
    [day, month, year] = ticket.showDate.split(/[/-]/).map(Number);
  } else {
    const created = new Date(ticket.createdAt);
    year = created.getFullYear();
    month = created.getMonth() + 1;
    day = created.getDate();
  }

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const showDateObj = new Date(year, month - 1, day);
  const showMidnight = showDateObj.getTime();

  const formattedDate = showDateObj.toLocaleDateString('en-IN');
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  let status = 'active';
  if (showMidnight > todayMidnight) {
    status = 'upcoming';
  } else if (showMidnight < todayMidnight) {
    status = 'expired';
  }

  return { formattedDate, isoDate, status };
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

  const selectedMeta = selectedTicket ? getTicketDateState(selectedTicket) : null;
  const selectedVenue = selectedTicket?.venue || DEFAULT_VENUE;

  const qrPayload = selectedTicket
    ? JSON.stringify({
        code: selectedTicket.bookingCode,
        movie: selectedTicket.movieId?.title || 'Movie',
        venue: selectedVenue,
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
                const { formattedDate, status } = getTicketDateState(ticket);
                const ticketVenue = ticket.venue || DEFAULT_VENUE;
                const badgeLabel =
                  status === 'upcoming' ? 'Upcoming' : status === 'expired' ? 'Expired' : 'Active QR';
                const badgeStyle =
                  status === 'upcoming'
                    ? { background: 'rgba(250, 204, 21, 0.16)', color: '#facc15' }
                    : status === 'expired'
                      ? { background: 'rgba(255, 107, 107, 0.16)', color: '#ff6b6b' }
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
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                          <h4>{ticket.movieId?.title || 'Movie'}</h4>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              padding: '0.18rem 0.5rem',
                              borderRadius: '999px',
                              flexShrink: 0,
                              ...badgeStyle,
                            }}
                          >
                            {badgeLabel}
                          </span>
                        </div>
                        <span className="ticket-code">{ticket.bookingCode}</span>
                        <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          <i className="bx bxs-map" style={{ color: 'var(--main-color)' }}></i> {ticketVenue}
                        </p>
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
                {selectedMeta.status === 'active' ? (
                  <>
                    <h3>
                      <i className="bx bxs-check-circle"></i> Valid Ticket Pass
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      QR valid today (<strong>{selectedMeta.formattedDate}</strong>) for the{' '}
                      <strong>{selectedTicket.showtime}</strong> show
                    </p>
                  </>
                ) : selectedMeta.status === 'upcoming' ? (
                  <>
                    <h3 style={{ color: '#facc15' }}>
                      <i className="bx bxs-lock-alt"></i> Upcoming Ticket Pass
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      QR code is blurred and will unlock on{' '}
                      <strong>{selectedMeta.formattedDate}</strong>
                    </p>
                  </>
                ) : (
                  <>
                    <h3 style={{ color: '#ff6b6b' }}>
                      <i className="bx bx-time-five"></i> Expired Ticket Pass
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      This QR pass expired after <strong>{selectedMeta.formattedDate}</strong>
                    </p>
                  </>
                )}

                <div
                  className="qr-wrapper"
                  style={{ position: 'relative', overflow: 'hidden' }}
                >
                  <div
                    style={
                      selectedMeta.status !== 'active'
                        ? {
                            filter: 'blur(8px)',
                            opacity: 0.5,
                            pointerEvents: 'none',
                            userSelect: 'none',
                          }
                        : undefined
                    }
                  >
                    <QRCodeSVG
                      value={qrPayload}
                      size={135}
                      bgColor="#ffffff"
                      fgColor="#090a0f"
                      level="M"
                    />
                  </div>

                  {selectedMeta.status === 'upcoming' && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(9, 10, 15, 0.58)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textAlign: 'center',
                        padding: '0.5rem',
                        borderRadius: '10px',
                      }}
                    >
                      <i
                        className="bx bxs-lock"
                        style={{ fontSize: '1.25rem', color: '#facc15', marginBottom: '0.2rem' }}
                      ></i>
                      <span>Unlocks on {selectedMeta.formattedDate}</span>
                    </div>
                  )}

                  {selectedMeta.status === 'expired' && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(9, 10, 15, 0.62)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textAlign: 'center',
                        padding: '0.5rem',
                        borderRadius: '10px',
                      }}
                    >
                      <i
                        className="bx bx-x-circle"
                        style={{ fontSize: '1.25rem', color: '#ff6b6b', marginBottom: '0.2rem' }}
                      ></i>
                      <span>Expired ({selectedMeta.formattedDate})</span>
                    </div>
                  )}
                </div>

                <div className="ticket-details">
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span>VENUE</span>
                    <strong>{selectedVenue}</strong>
                  </div>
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