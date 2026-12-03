const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    bookingCode: { type: String, required: true },
    venue: { type: String, default: 'INOX Megaplex: Inorbit Mall, Malad (W)' },
    showDate: { type: String, required: true }, // "YYYY-MM-DD"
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

module.exports = mongoose.model('Booking', bookingSchema);