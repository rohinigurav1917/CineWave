import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/api/newsletter`, { email });
      setStatus(res.data.message);
      setEmail('');
    } catch (err) {
      setStatus(err.response?.data?.error || 'Subscription failed');
    }
  };

  return (
    <section className="newsletter" id="newsletter">
      <h2>Subscribe To Get<br />Newsletter</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          className="email"
          placeholder="Enter Email..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input type="submit" value="Subscribe" className="btn" />
      </form>
      {status && <p style={{ color: 'var(--main-color)' }}>{status}</p>}
    </section>
  );
}