const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  seats: [{ type: String, required: true }],
  snacks: [
    {
      name: String,
      qty: Number,
      price: Number
    }
  ],
  showtime: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  bookingCode: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);