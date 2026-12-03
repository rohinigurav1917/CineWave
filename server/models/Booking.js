const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    movieTitle: { type: String, required: true },
    showDate: { type: String, required: true }, // Format: "YYYY-MM-DD" (e.g. "2026-12-03")
    showtime: { type: String, required: true }, // e.g. "7:00 PM"
    seats: [{ type: String, required: true }],
    totalAmount: { type: Number, required: true },
    paymentMode: { type: String, default: "UPI" },
  },
  { timestamps: true } // Automatically creates createdAt & updatedAt
);