import { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

// Generates a consistent upcoming release date for each movie
const getReleaseTimestamp = (movieId, index) => {
  const daysAhead = ((index * 7 + (movieId?.charCodeAt(movieId.length - 1) || 5)) % 45) + 3;
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  target.setHours(10, 0, 0, 0);
  return target.getTime();
};

const formatCountdown = (ms) => {
  if (ms <= 0) return 'OUT NOW';
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hrs = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((ms / (1000 * 60)) % 60);
  const secs = Math.floor((ms / 1000) % 60);
  return `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
};

export default function ComingSoon({
  movies = [],
  onSelectMovie,
  onOpenDetail,
  watchlist = [],
  onToggleFavorite,
}) {
  const [now, setNow] = useState(Date.now());
  const [showRemindersOnly, setShowRemindersOnly] = useState(false);
  const [toast, setToast] = useState('');

  const [reminders, setReminders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cinewave_reminders')) || [];
    } catch {
      return [];
    }
  });

  const [hyped, setHyped] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cinewave_hyped')) || [];
    } catch {
      return [];
    }
  });

  // Live 1-second countdown ticker
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('cinewave_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('cinewave_hyped', JSON.stringify(hyped));
  }, [hyped]);

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const toggleReminder = (movie) => {
    const exists = reminders.includes(movie._id);
    setReminders((prev) =>
      exists ? prev.filter((id) => id !== movie._id) : [...prev, movie._id]
    );
    triggerToast(
      exists ? `Removed reminder for ${movie.title}` : `🔔 We'll notify you when ${movie.title} releases!`
    );
  };

  const toggleHype = (movieId) => {
    setHyped((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
  };

  const displayedMovies = showRemindersOnly
    ? movies.filter((m) => reminders.includes(m._id))
    : movies;

  return (
    <section className="coming" id="coming">
      <div className="coming-header">
        <h2 className="heading" style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>
          Coming Soon
        </h2>

        <div className="coming-tabs">
          <button
            className={`pill ${!showRemindersOnly ? 'active' : ''}`}
            onClick={() => setShowRemindersOnly(false)}
          >
            All Upcoming ({movies.length})
          </button>
          <button
            className={`pill ${showRemindersOnly ? 'active' : ''}`}
            onClick={() => setShowRemindersOnly(true)}
          >
            <i className="bx bxs-bell-ring"></i> My Reminders ({reminders.length})
          </button>
        </div>
      </div>

      {toast && <div className="coming-toast">{toast}</div>}

      {displayedMovies.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 1rem' }}>
          <p>No reminders set yet. Tap the bell icon on any upcoming movie to get notified!</p>
          <button className="btn" style={{ marginTop: '1rem' }} onClick={() => setShowRemindersOnly(false)}>
            View All Upcoming
          </button>
        </div>
      ) : (
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={18}
          navigation
          loop={displayedMovies.length > 4}
          autoplay={{ delay: 4500, disableOnInteraction: true }}
          pagination={{ clickable: true }}
          breakpoints={{
            0: { slidesPerView: 1.3 },
            480: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
          }}
          className="coming-container"
        >
          {displayedMovies.map((movie, idx) => {
            const isSaved = watchlist.includes(movie._id);
            const isReminded = reminders.includes(movie._id);
            const isHyped = hyped.includes(movie._id);
            const baseHype = 120 + ((idx * 37) % 450);
            const hypeCount = baseHype + (isHyped ? 1 : 0);
            const timeLeft = getReleaseTimestamp(movie._id, idx) - now;

            return (
              <SwiperSlide className="box coming-card" key={movie._id} onClick={() => onSelectMovie(movie)}>
                <span className="countdown-badge">
                  <i className="bx bx-time-five"></i> {formatCountdown(timeLeft)}
                </span>

                <button
                  className={`fav-btn ${isSaved ? 'saved' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(movie._id);
                  }}
                  title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  <i className={`bx ${isSaved ? 'bxs-heart' : 'bx-heart'}`}></i>
                </button>

                <div className="box-img">
                  <img src={movie.posterUrl} alt={movie.title} />
                  <div className="card-overlay card-overlay-stack">
                    <button
                      className="btn btn-glass"
                      style={{ width: '100%', padding: '0.45rem', fontSize: '0.78rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(movie);
                      }}
                    >
                      <i className="bx bx-play-circle"></i> Watch Trailer
                    </button>
                    <span className="btn" style={{ width: '100%', padding: '0.45rem', fontSize: '0.78rem' }}>
                      <i className="bx bx-chair"></i> Pre-Book Seats
                    </span>
                  </div>
                </div>

                <div className="box-info">
                  <h3>{movie.title}</h3>
                  <span>{movie.duration} • {movie.genre}</span>

                  <div className="coming-actions">
                    <button
                      className={`hype-btn ${isHyped ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleHype(movie._id);
                      }}
                      title="Mark as Interested"
                    >
                      <i className={`bx ${isHyped ? 'bxs-flame' : 'bx-flame'}`}></i>
                      <span>{hypeCount}</span>
                    </button>

                    <button
                      className={`notify-btn ${isReminded ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleReminder(movie);
                      }}
                    >
                      <i className={`bx ${isReminded ? 'bxs-bell-ring' : 'bx-bell'}`}></i>
                      <span>{isReminded ? 'Notified' : 'Remind Me'}</span>
                    </button>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}
    </section>
  );
}