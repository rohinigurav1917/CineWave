const SEAT_HOLD_HOURS = 3; // Change to 0.05 (3 mins) while testing, then back to 3

// GET occupied seats for a specific movie + date + showtime (within last X hours)
router.get("/occupied", async (req, res) => {
  try {
    const { movieId, showDate, showtime } = req.query;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    const activeBookings = await Booking.find({
      movieId,
      showDate,
      showtime,
      createdAt: { $gte: cutoffTime },
    });

    const occupiedSeats = activeBookings.flatMap((b) => b.seats);
    res.json({ occupiedSeats });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch occupied seats" });
  }
});

// POST create a new booking (checks only active bookings for that date + showtime)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { movieId, movieTitle, showDate, showtime, seats, totalAmount, paymentMode } = req.body;
    const cutoffTime = new Date(Date.now() - SEAT_HOLD_HOURS * 60 * 60 * 1000);

    // Check if any requested seat is currently active for this date + showtime
    const existing = await Booking.find({
      movieId,
      showDate,
      showtime,
      createdAt: { $gte: cutoffTime },
      seats: { $in: seats },
    });

    if (existing.length > 0) {
      return res.status(409).json({ message: "One or more selected seats were just booked." });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      movieId,
      movieTitle,
      showDate,
      showtime,
      seats,
      totalAmount,
      paymentMode,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: "Booking failed" });
  }
});