const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// Get all occupied seats for a movie and showtime
router.get('/occupied', async (req, res) => {
  try {
    const { movieId, showtime } = req.query;
    const bookings = await Booking.find({ movieId, showtime });
    const occupiedSeats = bookings.flatMap((b) => b.seats);
    res.json(occupiedSeats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new booking (login/account required)
router.post('/', async (req, res) => {
  try {
    const { movieId, showtime, seats, snacks, totalPrice, userId, paymentMode } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Please sign in or register an account before completing payment.',
      });
    }

    if (!movieId || !showtime || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        error: 'Movie, showtime, and at least one seat are required.',
      });
    }

    const existing = await Booking.find({
      movieId,
      showtime,
      seats: { $in: seats },
    });
    if (existing.length > 0) {
      return res.status(409).json({
        error: 'One or more selected seats were just booked. Please pick others.',
      });
    }

    const bookingCode = 'CW-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const paymentRef = 'PAY-' + Math.random().toString(36).substring(2, 10).toUpperCase();

    const booking = await Booking.create({
      userId,
      movieId,
      showtime,
      seats,
      snacks: snacks || [],
      totalPrice,
      paymentMode: paymentMode || 'UPI',
      paymentStatus: 'Paid',
      paymentRef,
      bookingCode,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get bookings for a specific user
router.get('/user/:userId', async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId })
      .populate('movieId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;