import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isRegister) {
        await axios.post(`${API_URL}/api/auth/register`, {
          name,
          email,
          password,
        });
        setSuccess('Account created! Please sign in.');
        setIsRegister(false);
        setPassword('');
      } else {
        const res = await axios.post(`${API_URL}/api/auth/login`, {
          email,
          password,
        });
        localStorage.setItem('cinewave_token', res.data.token);
        localStorage.setItem('cinewave_user', JSON.stringify(res.data.user));
        onLoginSuccess(res.data.user);
        onClose();
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
            <p>
              {isRegister
                ? 'Join CineWave to save your tickets'
                : 'Sign in to view your bookings'}
            </p>
          </div>
          <button className="close-icon" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="auth-tabs">
          <button
            className={!isRegister ? 'active' : ''}
            onClick={() => {
              setIsRegister(false);
              setError('');
              setSuccess('');
            }}
          >
            Sign In
          </button>
          <button
            className={isRegister ? 'active' : ''}
            onClick={() => {
              setIsRegister(true);
              setError('');
              setSuccess('');
            }}
          >
            Register
          </button>
        </div>

        {error && <p className="auth-msg error">{error}</p>}
        {success && <p className="auth-msg success">{success}</p>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Rohit Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}