import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

const EMPTY_FORM = {
  title: '',
  genre: 'Action',
  duration: '120 min',
  rating: '4.5',
  category: 'now-showing',
  poster: '',
  trailerUrl: '',
  description: '',
};

export default function AdminModal({
  isOpen,
  onClose,
  movies = [],
  onMoviesUpdated,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setForm(EMPTY_FORM);
      setEditingId(null);
      setStatusMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getAuthConfig = () => {
    const token =
      localStorage.getItem('cinewave_token') ||
      localStorage.getItem('token') ||
      '';
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSelect = (movie) => {
    setEditingId(movie._id);
    setForm({
      title: movie.title || '',
      genre: movie.genre || 'Action',
      duration: movie.duration || '120 min',
      rating: movie.rating ?? '4.5',
      category: movie.category || 'now-showing',
      poster: movie.poster || '',
      trailerUrl: movie.trailerUrl || '',
      description: movie.description || '',
    });
    setStatusMsg('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setStatusMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('');

    try {
      const payload = {
        ...form,
        rating: Number(form.rating) || 0,
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/api/movies/${editingId}`,
          payload,
          getAuthConfig()
        );
        setStatusMsg('Movie updated successfully.');
      } else {
        await axios.post(`${API_URL}/api/movies`, payload, getAuthConfig());
        setStatusMsg('Movie added successfully.');
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      if (onMoviesUpdated) await onMoviesUpdated();
    } catch (err) {
      setStatusMsg(
        err.response?.data?.message || 'Action failed. Check admin permissions.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = async (movie) => {
    const nextCategory =
      movie.category === 'coming-soon' ? 'now-showing' : 'coming-soon';
    setLoading(true);
    setStatusMsg('');

    try {
      await axios.put(
        `${API_URL}/api/movies/${movie._id}`,
        { category: nextCategory },
        getAuthConfig()
      );
      setStatusMsg(`Moved "${movie.title}" to ${nextCategory}.`);
      if (onMoviesUpdated) await onMoviesUpdated();
    } catch (err) {
      setStatusMsg(
        err.response?.data?.message || 'Could not update movie category.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (movie) => {
    setLoading(true);
    setStatusMsg('');

    try {
      await axios.delete(`${API_URL}/api/movies/${movie._id}`, getAuthConfig());
      if (editingId === movie._id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setStatusMsg(`Deleted "${movie.title}".`);
      if (onMoviesUpdated) await onMoviesUpdated();
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Could not delete movie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content admin-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{editingId ? 'Edit Movie' : 'Admin Movie Manager'}</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        {statusMsg && <p className="status-message">{statusMsg}</p>}

        <form onSubmit={handleSubmit} className="admin-form">
          <input
            type="text"
            name="title"
            placeholder="Movie Title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="genre"
            placeholder="Genre (e.g., Action, Romantic)"
            value={form.genre}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="duration"
            placeholder="Duration (e.g., 120 min)"
            value={form.duration}
            onChange={handleChange}
          />

          <input
            type="number"
            step="0.1"
            min="0"
            max="5"
            name="rating"
            placeholder="Rating (0 - 5)"
            value={form.rating}
            onChange={handleChange}
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="now-showing">Now Showing</option>
            <option value="coming-soon">Coming Soon</option>
          </select>

          <input
            type="url"
            name="poster"
            placeholder="Poster Image URL"
            value={form.poster}
            onChange={handleChange}
          />

          <input
            type="url"
            name="trailerUrl"
            placeholder="YouTube Embed / Trailer URL"
            value={form.trailerUrl}
            onChange={handleChange}
          />

          <textarea
            name="description"
            rows="3"
            placeholder="Short synopsis..."
            value={form.description}
            onChange={handleChange}
          />

          <div className="form-actions">
            <button type="submit" className="btn" disabled={loading}>
              {loading
                ? 'Saving...'
                : editingId
                  ? 'Update Movie'
                  : 'Add Movie'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="admin-movie-list">
          <h3>Existing Movies ({movies.length})</h3>
          {movies.map((movie) => (
            <div key={movie._id} className="admin-movie-row">
              <div>
                <strong>{movie.title}</strong>
                <span> ({movie.category || 'now-showing'})</span>
              </div>
              <div className="row-buttons">
                <button type="button" onClick={() => handleEditSelect(movie)}>
                  Edit
                </button>
                <button type="button" onClick={() => toggleCategory(movie)}>
                  {movie.category === 'coming-soon'
                    ? 'Move to Now Showing'
                    : 'Move to Coming Soon'}
                </button>
                <button type="button" onClick={() => handleDelete(movie)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}