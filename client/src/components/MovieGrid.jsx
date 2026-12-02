import { useState } from 'react';

export default function MovieGrid({
  movies = [],
  onSelectMovie,
  onOpenDetail,
  watchlist = [],
  onToggleFavorite,
}) {
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const genres = ['All', ...new Set(movies.map((m) => m.genre))];

  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.title.toLowerCase().includes(search.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  return (
    <section className="movies" id="movies">
      <div className="section-header">
        <h2 className="heading">Opening This Week</h2>

        <div className="controls-bar">
          <div className="search-box">
            <i className="bx bx-search"></i>
            <input
              type="text"
              placeholder="Search movies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="genre-pills">
            {genres.map((genre) => (
              <button
                key={genre}
                className={`pill ${selectedGenre === genre ? 'active' : ''}`}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredMovies.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '3rem' }}>
          No movies found. Try a different search or genre.
        </p>
      ) : (
        <div className="movie-container">
          {filteredMovies.map((movie) => {
            const isSaved = watchlist.includes(movie._id);
            return (
              <div className="box" key={movie._id} onClick={() => onSelectMovie(movie)}>
                <span className="rating-badge">
                  <i className="bx bxs-star"></i> {movie.avgRating || 4.5}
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
                      style={{ width: '100%', padding: '0.45rem', fontSize: '0.8rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(movie);
                      }}
                    >
                      <i className="bx bx-play-circle"></i> Trailer & Reviews
                    </button>
                    <span className="btn" style={{ width: '100%', padding: '0.45rem', fontSize: '0.8rem' }}>
                      <i className="bx bx-chair"></i> Select Seats
                    </span>
                  </div>
                </div>

                <div className="box-info">
                  <h3>{movie.title}</h3>
                  <span>{movie.duration} • {movie.genre}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}