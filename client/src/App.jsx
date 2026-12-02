import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from './config/api';
import Navbar from './components/Navbar';
import HeroSlider from './components/HeroSlider';
import MovieGrid from './components/MovieGrid';
import ComingSoon from './components/ComingSoon';
import Newsletter from './components/Newsletter';
import BookingModal from './components/BookingModal';
import WatchlistDrawer from './components/WatchlistDrawer';
import AuthModal from './components/AuthModal';
import MyTicketsDrawer from './components/MyTicketsDrawer';
import MovieDetailModal from './components/MovieDetailModal';
import AdminModal from './components/AdminModal';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [pendingBookingMovie, setPendingBookingMovie] = useState(null);
  const [detailMovie, setDetailMovie] = useState(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTicketsOpen, setIsTicketsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cinewave_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('movie_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    axios
      .get(`${API_URL}/api/movies`)
      .then((res) => setMovies(res.data))
      .catch((err) => console.error('Failed to load movies:', err));
  }, []);

  useEffect(() => {
    localStorage.setItem('movie_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const handleRequestBooking = (movie) => {
    if (!user) {
      setPendingBookingMovie(movie);
      setIsAuthOpen(true);
      return;
    }
    setSelectedMovie(movie);
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    if (pendingBookingMovie) {
      setSelectedMovie(pendingBookingMovie);
      setPendingBookingMovie(null);
    }
  };

  const handleCloseAuth = () => {
    setIsAuthOpen(false);
    setPendingBookingMovie(null);
  };

  const toggleFavorite = (movieId) => {
    setWatchlist((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const handleMovieAdded = (newMovie) => {
    setMovies((prev) => [newMovie, ...prev]);
  };

  const handleMovieUpdated = (updatedMovie) => {
    setMovies((prev) =>
      prev.map((m) => (m._id === updatedMovie._id ? updatedMovie : m))
    );
    if (detailMovie?._id === updatedMovie._id) {
      setDetailMovie(updatedMovie);
    }
  };

  const handleMovieDeleted = (movieId) => {
    setMovies((prev) => prev.filter((m) => m._id !== movieId));
    setWatchlist((prev) => prev.filter((id) => id !== movieId));
  };

  const handleLogout = () => {
    localStorage.removeItem('cinewave_token');
    localStorage.removeItem('cinewave_user');
    setUser(null);
    setSelectedMovie(null);
    setPendingBookingMovie(null);
    setIsTicketsOpen(false);
  };

  const nowShowing = movies.filter((m) => m.category === 'now_showing');
  const comingSoon = movies.filter((m) => m.category === 'coming_soon');
  const savedMovies = movies.filter((m) => watchlist.includes(m._id));

  return (
    <>
      <Navbar
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
        user={user}
        onOpenAuth={() => {
          setPendingBookingMovie(null);
          setIsAuthOpen(true);
        }}
        onOpenTickets={() => setIsTicketsOpen(true)}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <HeroSlider
        movies={nowShowing.slice(0, 4)}
        watchlist={watchlist}
        onToggleFavorite={toggleFavorite}
        onSelectMovie={handleRequestBooking}
        onOpenDetail={setDetailMovie}
      />

      <MovieGrid
        movies={nowShowing}
        onSelectMovie={handleRequestBooking}
        onOpenDetail={setDetailMovie}
        watchlist={watchlist}
        onToggleFavorite={toggleFavorite}
      />

      <ComingSoon
        movies={comingSoon}
        onSelectMovie={handleRequestBooking}
        onOpenDetail={setDetailMovie}
        watchlist={watchlist}
        onToggleFavorite={toggleFavorite}
      />

      <Newsletter />

      <section className="footer">
        <a href="#home" className="logo">
          <i className="bx bx-camera-movie"></i>CineWave
        </a>
        <div className="social">
          <a href="#"><i className="bx bxl-facebook-square"></i></a>
          <a href="#"><i className="bx bxl-twitter"></i></a>
          <a href="#"><i className="bx bxl-instagram"></i></a>
          <a href="#"><i className="bx bxl-whatsapp"></i></a>
        </div>
      </section>

      <div className="copyright">
        <p className="footer-copy">
          © 2026 CineWave Movies. All Rights Reserved. Crafted by{' '}
          <span className="footer-creator">Rohini Gurav</span>.
        </p>
      </div>

      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        savedMovies={savedMovies}
        onRemove={toggleFavorite}
        onBook={handleRequestBooking}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={handleCloseAuth}
        onLoginSuccess={handleAuthSuccess}
      />

      <MyTicketsDrawer
        isOpen={isTicketsOpen}
        onClose={() => setIsTicketsOpen(false)}
        user={user}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        movies={movies}
        onMovieAdded={handleMovieAdded}
        onMovieUpdated={handleMovieUpdated}
        onMovieDeleted={handleMovieDeleted}
      />

      {detailMovie && (
        <MovieDetailModal
          movie={detailMovie}
          user={user}
          onClose={() => setDetailMovie(null)}
          onBook={handleRequestBooking}
          onMovieUpdated={handleMovieUpdated}
        />
      )}

      {selectedMovie && (
        <BookingModal
          key={selectedMovie._id}
          movie={selectedMovie}
          user={user}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </>
  );
}