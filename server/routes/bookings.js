const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

const SEAT_HOLD_HOURS = 3;
const DEFAULT_VENUE = 'INOX Megaplex: Inorbit Mall, Malad (W)';

// GET occupied seats for a movie + venue + date + showtime (within last 3 hours)
router.get('/occupied', async (req, res) => {
  try {
    const { movieId, venue, showDate, showtime } = req.query;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    const filter = {
      movieId,
      showtime,
      createdAt: { $gte: cutoffTime },
    };
    if (venue) filter.venue = venue;
    if (showDate) filter.showDate = showDate;

    const activeBookings = await Booking.find(filter);
    const occupiedSeats = activeBookings.flatMap((b) => b.seats);

    res.json(occupiedSeats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load occupied seats' });
  }
});

// POST create new booking
router.post('/', async (req, res) => {
  try {
    const { movieId, venue, showDate, showtime, seats, snacks, totalPrice, paymentMode, userId } = req.body;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    const resolvedVenue = venue || DEFAULT_VENUE;
    const resolvedShowDate = showDate || new Date().toISOString().split('T')[0];

    const existing = await Booking.find({
      movieId,
      venue: resolvedVenue,
      showDate: resolvedShowDate,
      showtime,
      createdAt: { $gte: cutoffTime },
      seats: { $in: seats },
    });

    if (existing.length > 0) {
      return res.status(409).json({ error: 'One or more selected seats were just booked at this venue.' });
    }

    const bookingCode = `CW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const paymentRef = `PAY-${Date.now().toString().slice(-6)}`;

    const booking = await Booking.create({
      userId,
      movieId,
      bookingCode,
      venue: resolvedVenue,
      showDate: resolvedShowDate,
      showtime,
      seats,
      snacks: snacks || [],
      totalPrice,
      paymentMode: paymentMode || 'UPI',
      paymentStatus: 'Paid',
      paymentRef,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Booking failed. Please try again.' });
  }
});

// GET all bookings for a user (Order History)
router.get('/user/:userId', async (req, res) => {
  try {
    const tickets = await Booking.find({ userId: req.params.userId })
      .populate('movieId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

module.exports = router;