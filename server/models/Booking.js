const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    bookingCode: { type: String, required: true },
    showDate: { type: String, required: true }, // Saves "YYYY-MM-DD" (e.g., "2026-12-05")
    showtime: { type: String, required: true },
    seats: [{ type: String, required: true }],
    snacks: [
      {
        name: String,
        qty: Number,
        price: Number,
      },
    ],
    totalPrice: { type: Number, required: true },
    paymentMode: { type: String, default: 'UPI' },
    paymentStatus: { type: String, default: 'Paid' },
    paymentRef: { type: String },
  },
  { timestamps: true }
);