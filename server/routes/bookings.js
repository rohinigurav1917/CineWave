const SEAT_HOLD_HOURS = 3;

// 1. Fetch occupied seats for a specific movie + date + showtime (within last 3 hours)
router.get('/occupied', async (req, res) => {
  try {
    const { movieId, showDate, showtime } = req.query;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    const filter = {
      movieId,
      showtime,
      createdAt: { $gte: cutoffTime },
    };
    if (showDate) filter.showDate = showDate;

    const activeBookings = await Booking.find(filter);
    const occupiedSeats = activeBookings.flatMap((b) => b.seats);

    res.json(occupiedSeats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load occupied seats' });
  }
});

// 2. Save showDate when creating a booking
router.post('/', async (req, res) => {
  try {
    const { movieId, showDate, showtime, seats, snacks, totalPrice, paymentMode, userId } = req.body;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    const existing = await Booking.find({
      movieId,
      showDate,
      showtime,
      createdAt: { $gte: cutoffTime },
      seats: { $in: seats },
    });

    if (existing.length > 0) {
      return res.status(409).json({ error: 'One or more seats were just booked.' });
    }

    const booking = await Booking.create({
      userId,
      movieId,
      bookingCode: `CW-${Math.floor(100000 + Math.random() * 900000)}`,
      showDate,
      showtime,
      seats,
      snacks,
      totalPrice,
      paymentMode: paymentMode || 'UPI',
      paymentStatus: 'Paid',
      paymentRef: `PAY-${Date.now().toString().slice(-6)}`,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Booking failed' });
  }
});