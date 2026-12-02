import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

const DEFAULT_TRAILERS = {
  // Opening This Week
  CARGO: 'W5QJW0M5pik',
  FIRE: '2m1drlOZSDw',
  LCU: 'OKBMCL-frPU',
  MATRIX: 'vKQi3bBA1y8',
  'PIRATES CARIBBEAN': 'naQr0uTrH_s',
  AVENGERS: 'TcMBFSGVi1c',
  LEO: 'Po3jStA673E',
  'GREEN-BOOK': 'QkZxoko_HC0',
  'BEAUTY & BEAST': 'e3Nl_TCQXuw',
  KNIGHT: 'EXeTwQWrcwY',

  // Coming Soon
  'READY & NOT READY': 'ZtYTwUxhAoI',
  ZOOTOPIA: 'jWM0ct-OLsM',
  JOKER: 'zAGVQLHvwOY',
  'X-FAST': '32RAq6JzY-w',
  TWILIGHT: 'uxjNDE2fMjI',
  ANIMAL: 'Dydmpfo68DA',
  'STAR WARS': 'sGbxmsDFVnE',
  INTERSTELLAR: 'zSWdZVtXT7E',
  'HARRY POTTER': 'VyHV0BRtdxo',
  'CORPSE-BRIDE': 'AGACeWVdFqo',
};

const getEmbedUrl = (movie) => {
  if (movie.trailerUrl) {
    const match = movie.trailerUrl.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
    const id = match ? match[1] : movie.trailerUrl;
    return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  }
  const fallbackId = DEFAULT_TRAILERS[movie.title?.toUpperCase()] || 'TcMBFSGVi1c';
  return `https://www.youtube.com/embed/${fallbackId}?autoplay=1&rel=0`;
};

export default function MovieDetailModal({ movie, user, onClose, onBook, onMovieUpdated }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState(user?.name || '');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!movie) return null;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/api/movies/${movie._id}/reviews`, {
        userName: user?.name || userName.trim() || 'Guest',
        rating,
        comment: comment.trim(),
      });
      onMovieUpdated(res.data);
      setComment('');
      setRating(5);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not post review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{movie.title}</h2>
            <p>
              {movie.duration} • {movie.genre} •{' '}
              <strong style={{ color: '#facc15' }}>★ {movie.avgRating || 4.5}</strong> (
              {movie.reviews?.length || 0} reviews)
            </p>
          </div>
          <button className="close-icon" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="trailer-wrapper">
          <iframe
            src={getEmbedUrl(movie)}
            title={`${movie.title} Trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="detail-actions">
          <button
            className="btn"
            style={{ width: '100%' }}
            onClick={() => {
              onClose();
              onBook(movie);
            }}
          >
            <i className="bx bx-chair"></i> Book Tickets for {movie.title}
          </button>
        </div>

        <div className="reviews-section">
          <h3>Rate & Review</h3>

          <form onSubmit={handleReviewSubmit} className="review-form">
            <div className="star-picker">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={star <= (hoverRating || rating) ? 'star active' : 'star'}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  ★
                </button>
              ))}
              <span className="star-label">{rating} / 5</span>
            </div>

            {!user && (
              <input
                type="text"
                placeholder="Your name (optional)"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            )}

            <textarea
              rows="2"
              placeholder="Write your thoughts about the movie..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />

            {error && <p className="auth-msg error">{error}</p>}

            <button type="submit" className="btn btn-glass" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>

          <div className="reviews-list">
            {(!movie.reviews || movie.reviews.length === 0) ? (
              <p className="no-reviews">No reviews yet. Be the first to rate this movie!</p>
            ) : (
              movie.reviews.map((rev, idx) => (
                <div className="review-card" key={rev._id || idx}>
                  <div className="review-card-top">
                    <strong>{rev.userName}</strong>
                    <span className="review-stars">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p>{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}