require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');

const movies = [
  // Opening This Week
  { title: 'CARGO', duration: '180 min', genre: 'Drama', posterUrl: '/img/0212b4a89dc44f6cf134af4a4d13f156.jpg', category: 'now_showing' },
  { title: 'FIRE', duration: '120 min', genre: 'Horror', posterUrl: '/img/003c63ff84c1f1954f64273da184f8fe.jpg', category: 'now_showing' },
  { title: 'LCU', duration: '140 min', genre: 'Action', posterUrl: '/img/07d2d16a867f19de142ac54cf74dfb5a.jpg', category: 'now_showing' },
  { title: 'MATRIX', duration: '120 min', genre: 'Action', posterUrl: '/img/18d74ef46e722828f75cca91b009f4a5.jpg', category: 'now_showing' },
  { title: 'PIRATES CARIBBEAN', duration: '160 min', genre: 'Drama', posterUrl: '/img/23ff07b3be01046c20fdced300040d9b.jpg', category: 'now_showing' },
  { title: 'AVENGERS', duration: '120 min', genre: 'Action', posterUrl: '/img/2405f5d1220d45fef53df0bfe804e104.jpg', category: 'now_showing' },
  { title: 'LEO', duration: '120 min', genre: 'Action', posterUrl: '/img/2963cfc2110285c429a5fce4ec5dfda2.jpg', category: 'now_showing' },
  { title: 'GREEN-BOOK', duration: '120 min', genre: 'Adventure', posterUrl: '/img/3060cb44308317322b318f80334ef044.jpg', category: 'now_showing' },
  { title: 'BEAUTY & BEAST', duration: '120 min', genre: 'Love', posterUrl: '/img/446e92965c76aeb591fc3c0ac2daf7f5.jpg', category: 'now_showing' },
  { title: 'KNIGHT', duration: '120 min', genre: 'Adventure', posterUrl: '/img/5ffe79003530da912a82acac80be1426.jpg', category: 'now_showing' },

  // Coming Soon
  { title: 'Ready & NOT READY', duration: '120 min', genre: 'Romantic', posterUrl: '/img/786cb8b688270e0f2fff80da566c064b.jpg', category: 'coming_soon' },
  { title: 'ZOOTOPIA', duration: '120 min', genre: 'Comedy', posterUrl: '/img/930ebdcbe7dda50d57f4fa109ca7bb4c.jpg', category: 'coming_soon' },
  { title: 'JOKER', duration: '180 min', genre: 'Drama', posterUrl: '/img/99f8702093bd74454c4636a33f558c4a.jpg', category: 'coming_soon' },
  { title: 'X-FAST', duration: '130 min', genre: 'Action', posterUrl: '/img/9c5920d5720d7ba34ebf02096d6cc94e.jpg', category: 'coming_soon' },
  { title: 'TWILIGHT', duration: '120 min', genre: 'Romantic', posterUrl: '/img/a3dd594d51994f80c6d2bfe01f82ab2e.jpg', category: 'coming_soon' },
  { title: 'ANIMAL', duration: '180 min', genre: 'Action', posterUrl: '/img/bcfe47b4b2fbcb1dd40cef44569d6d81.jpg', category: 'coming_soon' },
  { title: 'STAR WARS', duration: '120 min', genre: 'Adventure', posterUrl: '/img/c7d1e62f702ad701bbe4c233e3eb404f.jpg', category: 'coming_soon' },
  { title: 'INTERSTELLAR', duration: '140 min', genre: 'Drama', posterUrl: '/img/d270896d9bfbc63513d1090224070e8b.jpg', category: 'coming_soon' },
  { title: 'HARRY POTTER', duration: '170 min', genre: 'Adventure', posterUrl: "/img/MIGHTYPRINT Harry Potter and the Sorcerer's Stone 20th Anniversary – Durable 17” x 24 Wall Art – NOT Made of Paper – Officially Licensed Collectible.jpeg", category: 'coming_soon' },
  { title: 'CORPSE-BRIDE', duration: '120 min', genre: 'Horror', posterUrl: '/img/ee55756b5dc1b7df15af705ed4ed2a49.jpg', category: 'coming_soon' }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await Movie.deleteMany({});
  await Movie.insertMany(movies);
  console.log('20 Movies Seeded Successfully!');
  process.exit();
}).catch((err) => {
  console.error(err);
  process.exit(1);
});