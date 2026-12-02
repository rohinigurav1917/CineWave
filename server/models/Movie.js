const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
}, { timestamps: true });

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  duration: { type: String, required: true },
  genre: { type: String, required: true },
  posterUrl: { type: String, required: true },
  category: { type: String, enum: ['now_showing', 'coming_soon'], required: true },
  price: { type: Number, default: 250 },
  trailerUrl: { type: String, default: '' },
  avgRating: { type: Number, default: 4.5 },
  reviews: [reviewSchema]
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);