import { useEffect, useState } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { API_URL } from '../config/api';

const VENUES = [
  {
    id: 'inox-malad',
    name: 'INOX Megaplex: Inorbit Mall, Malad (W)',
    prices: { standard: 200, premium: 250, recliner: 350 },
  },
  {
    id: 'pvr-goregaon',
    name: 'PVR ICON: Oberoi Mall, Goregaon (E)',
    prices: { standard: 220, premium: 280, recliner: 400 },
  },
  {
    id: 'inox-ghatkopar',
    name: 'INOX: R-City Mall, Ghatkopar (W)',
    prices: { standard: 190, premium: 240, recliner: 330 },
  },
  {
    id: 'pvr-lower-parel',
    name: 'PVR ICON: Phoenix Palladium, Lower Parel',
    prices: { standard: 280, premium: 360, recliner: 520 },
  },
  {
    id: 'cinepolis-seawoods',
    name: 'Cinepolis: Nexus Seawoods, Navi Mumbai',
    prices: { standard: 180, premium: 230, recliner: 310 },
  },
];

const ROWS = [
  { label: 'A', tier: 'Standard', tierKey: 'standard', className: 'tier-standard' },
  { label: 'B', tier: 'Premium', tierKey: 'premium', className: 'tier-premium' },
  { label: 'C', tier: 'Premium', tierKey: 'premium', className: 'tier-premium' },
  { label: 'D', tier: 'Recliner', tierKey: 'recliner', className: 'tier-recliner' },
];
const COLS = [1, 2, 3, 4, 5, 6];
const SHOWTIMES = ['1:30 PM', '4:30 PM', '7:00 PM', '10:15 PM'];

const SNACKS_MENU = [
  { id: 'popcorn', name: 'Caramel Popcorn (L)', price: 180, icon: '🍿' },
  { id: 'nachos', name: 'Cheese Nachos', price: 160, icon: '🧀' },
  { id: 'coke', name: 'Chilled Coke (500ml)', price: 110, icon: '🥤' },
  { id: 'combo', name: 'Couple Combo (2 Popcorn + 2 Coke)', price: 490, icon: '🎬' },
];

const PAYMENT_MODES = [
  { id: 'UPI', label: 'UPI' },
  { id: 'Card', label: 'Card' },
  { id: 'Net Banking', label: 'Net Banking' },
];

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'];

const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (isoDate) => {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const parsed = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? isoDate : parsed.toLocaleDateString('en-IN');
};

const getSeatPrice = (seatId, venueObj) => {
  const rowObj = ROWS.find((r) => r.label === seatId[0]);
  const tierKey = rowObj ? rowObj.tierKey : 'premium';
  return venueObj.prices[tierKey];
};

const inputStyle = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid rgba(255, 255, 255, 0.14)',
  background: 'rgba(255, 255, 255, 0.04)',
  color: '#fff',
  fontSize: '0.84rem',
  boxSizing: 'border-box',
};

export default function BookingModal({ movie, onClose, user, onBookingSuccess }) {
  const today = getTodayDate();

  const [step, setStep] = useState(1); // 1 = Seats, 2 = Snacks & Payment
  const [venue, setVenue] = useState(VENUES[0].name);
  const [showDate, setShowDate] = useState(today);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [snackQty, setSnackQty] = useState({});
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [showtime, setShowtime] = useState('7:00 PM');
  const [bookingData, setBookingData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const activeVenue = VENUES.find((v) => v.name === venue) || VENUES[0];

  useEffect(() => {
    if (!movie?._id) return;
    setStep(1);
    setSelectedSeats([]);
    setSnackQty({});
    setPaymentMode('UPI');
    setUpiId('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setSelectedBank(BANKS[0]);
    setBookingData(null);
    setError('');
    axios
      .get(
        `${API_URL}/api/bookings/occupied?movieId=${movie._id}&venue=${encodeURIComponent(venue)}&showDate=${encodeURIComponent(showDate)}&showtime=${encodeURIComponent(showtime)}`
      )
      .then((res) => {
        const seats = Array.isArray(res.data) ? res.data : res.data?.occupiedSeats || [];
        setOccupiedSeats(seats);
      })
      .catch((err) => console.error('Failed to load seats:', err));
  }, [movie?._id, venue, showDate, showtime]);

  if (!movie) return null;

  const seatsTotal = selectedSeats.reduce((sum, seatId) => sum + getSeatPrice(seatId, activeVenue), 0);
  const selectedSnacks = SNACKS_MENU.filter((item) => (snackQty[item.id] || 0) > 0).map((item) => ({
    name: item.name,
    qty: snackQty[item.id],
    price: item.price,
  }));
  const snacksTotal = selectedSnacks.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalPrice = seatsTotal + snacksTotal;

  const toggleSeat = (seatId) => {
    if (occupiedSeats.includes(seatId)) return;
    setError('');
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const updateSnack = (id, delta) => {
    setSnackQty((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const validatePaymentDetails = () => {
    if (paymentMode === 'UPI') {
      if (!upiId.trim() || !upiId.includes('@')) {
        return 'Please enter a valid demo UPI ID (e.g., name@upi).';
      }
    } else if (paymentMode === 'Card') {
      const digitsOnly = cardNumber.replace(/\D/g, '');
      if (digitsOnly.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        return 'Please enter demo card number, expiry, and CVV.';
      }
    }
    return '';
  };

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) return;

    const validationError = validatePaymentDetails();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/api/bookings`, {
        movieId: movie._id,
        venue,
        showDate,
        showtime,
        seats: selectedSeats,
        snacks: selectedSnacks,
        totalPrice,
        paymentMode,
        userId: user?.id,
      });
      setBookingData(res.data);
      setOccupiedSeats((prev) => [...prev, ...selectedSeats]);
      setSelectedSeats([]);
      if (onBookingSuccess) {
        onBookingSuccess(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resolvedMode = bookingData?.paymentMode || paymentMode;
  const resolvedStatus = bookingData?.paymentStatus || 'Paid';
  const resolvedRef = bookingData?.paymentRef || 'PAY-CONFIRMED';
  const resolvedVenue = bookingData?.venue || venue;
  const resolvedDate = bookingData?.showDate || showDate;
  const displayDate = formatDisplayDate(resolvedDate);
  const isUpcomingBooking = resolvedDate > today;

  const qrPayload = bookingData
    ? JSON.stringify({
        code: bookingData.bookingCode,
        movie: movie.title,
        venue: resolvedVenue,
        showDate: resolvedDate,
        showtime: bookingData.showtime,
        seats: bookingData.seats,
        total: bookingData.totalPrice,
        paymentMode: resolvedMode,
        paymentStatus: resolvedStatus,
        paymentRef: resolvedRef,
      })
    : '';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{movie.title}</h2>
            <p>{movie.duration} • {movie.genre}</p>
          </div>
          <button className="close-icon" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        {bookingData ? (
          <div>
            <div className="ticket-stub">
              {isUpcomingBooking ? (
                <>
                  <h3 style={{ color: '#facc15' }}>
                    <i className="bx bxs-lock-alt"></i> Booking Confirmed (Upcoming)
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    QR code is blurred and will unlock on <strong>{displayDate}</strong>
                  </p>
                </>
              ) : (
                <>
                  <h3><i className="bx bxs-check-circle"></i> Booking Confirmed</h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Scan this QR code at the cinema entrance
                  </p>
                </>
              )}

              <div
                className="qr-wrapper"
                style={{ position: 'relative', overflow: 'hidden' }}
              >
                <div
                  style={
                    isUpcomingBooking
                      ? { filter: 'blur(8px)', opacity: 0.5, pointerEvents: 'none', userSelect: 'none' }
                      : undefined
                  }
                >
                  <QRCodeSVG value={qrPayload} size={130} bgColor="#ffffff" fgColor="#090a0f" level="M" />
                </div>

                {isUpcomingBooking && (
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
                    <i className="bx bxs-lock" style={{ fontSize: '1.25rem', color: '#facc15', marginBottom: '0.2rem' }}></i>
                    <span>Unlocks on {displayDate}</span>
                  </div>
                )}
              </div>

              <div className="ticket-details">
                <div style={{ gridColumn: '1 / -1' }}>
                  <span>VENUE</span>
                  <strong>{resolvedVenue}</strong>
                </div>
                <div><span>BOOKING ID</span><strong>{bookingData.bookingCode}</strong></div>
                <div><span>DATE</span><strong>{displayDate}</strong></div>
                <div><span>SHOWTIME</span><strong>{bookingData.showtime}</strong></div>
                <div><span>SEATS</span><strong>{bookingData.seats.join(', ')}</strong></div>
                <div><span>PAYMENT</span><strong>{resolvedMode} • {resolvedStatus}</strong></div>
                <div><span>TOTAL PAID</span><strong>₹{bookingData.totalPrice}</strong></div>
              </div>

              {bookingData.snacks?.length > 0 && (
                <div className="ticket-snacks">
                  <span>SNACKS: </span>
                  {bookingData.snacks.map((s) => `${s.qty}x ${s.name}`).join(', ')}
                </div>
              )}
            </div>
            <button className="btn" style={{ width: '100%' }} onClick={onClose}>
              Done
            </button>
          </div>
        ) : step === 1 ? (
          <>
            <div className="venue-picker-group">
              <label htmlFor="venue-select" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Select Venue / Cinema
              </label>
              <select
                id="venue-select"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                style={{ ...inputStyle, marginTop: '0.35rem', marginBottom: '0.75rem', cursor: 'pointer' }}
              >
                {VENUES.map((v) => (
                  <option key={v.id} value={v.name} style={{ background: '#141722', color: '#fff' }}>
                    {v.name} (₹{v.prices.standard}–₹{v.prices.recliner})
                  </option>
                ))}
              </select>
            </div>

            <div className="date-picker-group">
              <label htmlFor="show-date" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Select Date
              </label>
              <input
                id="show-date"
                type="date"
                min={today}
                value={showDate}
                onChange={(e) => setShowDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: 'dark', marginTop: '0.35rem', marginBottom: '0.85rem' }}
              />
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Select Showtime</p>
            <div className="showtime-pills">
              {SHOWTIMES.map((time) => (
                <button
                  key={time}
                  className={`pill ${showtime === time ? 'active' : ''}`}
                  onClick={() => setShowtime(time)}
                >
                  {time}
                </button>
              ))}
            </div>

            <div className="cinema-screen">
              <span>SCREEN THIS WAY</span>
            </div>

            <div className="seat-grid">
              {ROWS.map((row) =>
                COLS.map((col) => {
                  const seatId = `${row.label}${col}`;
                  const isOccupied = occupiedSeats.includes(seatId);
                  const isSelected = selectedSeats.includes(seatId);
                  const seatPrice = getSeatPrice(seatId, activeVenue);
                  return (
                    <button
                      key={seatId}
                      className={`seat ${row.className} ${isOccupied ? 'occupied' : ''} ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleSeat(seatId)}
                      disabled={isOccupied}
                      title={`${row.tier} - ₹${seatPrice}`}
                    >
                      {seatId}
                    </button>
                  );
                })
              )}
            </div>

            <div className="seat-legend">
              <span><i className="legend-dot" style={{ border: '1px solid #38bdf8' }}></i>Std ₹{activeVenue.prices.standard}</span>
              <span><i className="legend-dot" style={{ border: '1px solid #a855f7' }}></i>Prem ₹{activeVenue.prices.premium}</span>
              <span><i className="legend-dot" style={{ border: '1px solid #facc15' }}></i>Recliner ₹{activeVenue.prices.recliner}</span>
              <span><i className="legend-dot" style={{ background: '#2b2d38' }}></i>Booked</span>
            </div>

            {error && (
              <p style={{ color: '#ff6b6b', fontSize: '0.82rem', textAlign: 'center', marginBottom: '0.8rem' }}>
                {error}
              </p>
            )}

            <div className="booking-summary">
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                  {selectedSeats.length > 0 ? `Seats: ${selectedSeats.join(', ')}` : 'Tap seats to select'}
                </span>
                <strong style={{ fontSize: '1.1rem' }}>Seats: ₹{seatsTotal}</strong>
              </div>
              <button
                className="btn"
                onClick={() => setStep(2)}
                disabled={selectedSeats.length === 0}
                style={{ opacity: selectedSeats.length === 0 ? 0.5 : 1 }}
              >
                Next: Snacks <i className="bx bx-right-arrow-alt"></i>
              </button>
            </div>
          </>
        ) : (
          <>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
              Grab a bite? (Optional — skip if you just want tickets)
            </p>

            <div className="snacks-list">
              {SNACKS_MENU.map((item) => {
                const qty = snackQty[item.id] || 0;
                return (
                  <div className="snack-row" key={item.id}>
                    <div className="snack-info">
                      <span className="snack-emoji">{item.icon}</span>
                      <div>
                        <h4>{item.name}</h4>
                        <span>₹{item.price}</span>
                      </div>
                    </div>
                    <div className="qty-control">
                      <button onClick={() => updateSnack(item.id, -1)} disabled={qty === 0}>−</button>
                      <span>{qty}</span>
                      <button onClick={() => updateSnack(item.id, 1)}>+</button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Payment Mode
              </p>
              <div className="showtime-pills" style={{ marginBottom: '0.65rem' }}>
                {PAYMENT_MODES.map((mode) => (
                  <button
                    type="button"
                    key={mode.id}
                    className={`pill ${paymentMode === mode.id ? 'active' : ''}`}
                    onClick={() => {
                      setPaymentMode(mode.id);
                      setError('');
                    }}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {paymentMode === 'UPI' && (
                <input
                  type="text"
                  placeholder="Enter demo UPI ID (e.g., rohini@upi)"
                  value={upiId}
                  onChange={(e) => {
                    setUpiId(e.target.value);
                    setError('');
                  }}
                  style={inputStyle}
                />
              )}

              {paymentMode === 'Card' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Demo Card Number (e.g., 4111 2222 3333 4444)"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(e.target.value);
                      setError('');
                    }}
                    style={inputStyle}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        setCardExpiry(e.target.value);
                        setError('');
                      }}
                      style={inputStyle}
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value);
                        setError('');
                      }}
                      style={inputStyle}
                    />
                  </div>
                </div>
              )}

              {paymentMode === 'Net Banking' && (
                <select
                  value={selectedBank}
                  onChange={(e) => {
                    setSelectedBank(e.target.value);
                    setError('');
                  }}
                  style={inputStyle}
                >
                  {BANKS.map((bank) => (
                    <option key={bank} value={bank} style={{ background: '#141722', color: '#fff' }}>
                      {bank}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {error && (
              <p style={{ color: '#ff6b6b', fontSize: '0.82rem', textAlign: 'center', marginTop: '0.65rem' }}>
                {error}
              </p>
            )}

            <div className="booking-summary" style={{ marginTop: '1rem', gap: '0.75rem' }}>
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    display: 'block',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Seats ₹{seatsTotal}{snacksTotal > 0 ? ` + ₹${snacksTotal}` : ''} • {paymentMode}
                </span>
                <strong style={{ fontSize: '1.1rem', whiteSpace: 'nowrap' }}>Total: ₹{totalPrice}</strong>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                <button
                  className="btn btn-glass"
                  style={{ padding: '0.6rem 0.9rem' }}
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button className="btn" onClick={handleConfirm} disabled={loading}>
                  {loading ? 'Processing...' : 'Confirm & Pay'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}