import { useState } from 'react';

export default function HeroSlider({
  movies = [],
  watchlist = [],
  onToggleFavorite,
  onSelectMovie,
  onOpenDetail,
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (movies.length === 0) return null;

  const activeMovie = movies[activeIndex] || movies[0];
  const isSaved = watchlist.includes(activeMovie._id);

  return (
    <section className="hero-spotlight" id="home">
      <div
        className="hero-backdrop"
        style={{ backgroundImage: `url(${activeMovie.posterUrl})` }}
      />
      <div className="hero-gradient" />

      <div className="hero-content">
        <div className="hero-info">
          <span className="hero-badge">
            <i className="bx bxs-flame"></i> TRENDING IN CINEMAS
          </span>
          <h1>{activeMovie.title}</h1>
          <div className="hero-meta">
            <span><i className="bx bx-time-five"></i> {activeMovie.duration}</span>
            <span><i className="bx bx-film"></i> {activeMovie.genre}</span>
            <span>
              <i className="bx bxs-star" style={{ color: '#facc15' }}></i>{' '}
              {activeMovie.avgRating || 4.5} / 5
            </span>
          </div>
          <p className="hero-desc">
            Experience {activeMovie.title} on the big screen with Dolby Atmos sound. Pick your favorite seats in seconds and get an instant digital pass.
          </p>

          <div className="hero-buttons">
            <button className="btn" onClick={() => onSelectMovie(activeMovie)}>
              <i className="bx bx-chair"></i> Book Tickets
            </button>
            <button className="btn btn-glass" onClick={() => onOpenDetail(activeMovie)}>
              <i className="bx bx-play-circle"></i> Watch Trailer
            </button>
            <button
              className={`btn btn-glass ${isSaved ? 'saved' : ''}`}
              onClick={() => onToggleFavorite(activeMovie._id)}
            >
              <i className={`bx ${isSaved ? 'bxs-heart' : 'bx-heart'}`}></i>
              {isSaved ? 'Saved' : 'Watchlist'}
            </button>
          </div>
        </div>

        <div className="hero-dock">
          <p className="dock-label">Tap a poster to preview</p>
          <div className="dock-cards">
            {movies.map((movie, idx) => (
              <div
                key={movie._id}
                className={`dock-card ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <img src={movie.posterUrl} alt={movie.title} />
                <span>{movie.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}