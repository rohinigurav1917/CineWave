export default function WatchlistDrawer({ isOpen, onClose, savedMovies, onRemove, onBook }) {
  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>
            <i className="bx bxs-heart" style={{ color: 'var(--main-color)' }}></i> Your Watchlist ({savedMovies.length})
          </h2>
          <button className="close-icon" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="drawer-body">
          {savedMovies.length === 0 ? (
            <div className="drawer-empty">
              <i className="bx bx-heart"></i>
              <p>Your watchlist is empty.</p>
              <span>Tap the heart icon on any movie to save it here.</span>
            </div>
          ) : (
            savedMovies.map((movie) => (
              <div className="drawer-item" key={movie._id}>
                <img src={movie.posterUrl} alt={movie.title} />
                <div className="drawer-item-info">
                  <h4>{movie.title}</h4>
                  <span>{movie.duration} • {movie.genre}</span>
                  <div className="drawer-item-actions">
                    <button
                      className="btn"
                      style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem' }}
                      onClick={() => {
                        onClose();
                        onBook(movie);
                      }}
                    >
                      Book Now
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => onRemove(movie._id)}
                      title="Remove from Watchlist"
                    >
                      <i className="bx bx-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}